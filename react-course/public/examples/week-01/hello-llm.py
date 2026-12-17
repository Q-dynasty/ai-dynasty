"""Python 3.9+，无需第三方包。先 --dry-run，再 --check，最后真实调用。
超时为单次阻塞网络操作超时；本例不自动重试，不跟随重定向。
"""
import json
import os
import re
import socket
import sys
import urllib.error
import urllib.parse
import urllib.request


class LessonError(Exception):
    pass


SAMPLE_MESSAGES = [
    {"role": "system", "content": "你是一名 AI 助教，要把复杂概念讲得清楚、准确、通俗。"},
    {"role": "user", "content": "请用 3 句话解释什么是大语言模型。"},
]


def load_config(env=None):
    env = os.environ if env is None else env
    key = env.get("OPENAI_API_KEY", "").strip()
    if not key or key == "YOUR_API_KEY" or re.search(r"\s", key):
        raise LessonError("请先配置有效格式的 OPENAI_API_KEY；不要把密钥写进代码或作业。")
    model = env.get("LLM_MODEL", "").strip()
    if not model or model == "YOUR_MODEL" or re.search(r"\s", model):
        raise LessonError("请设置 LLM_MODEL 为供应商提供且你的账号有权使用的模型 ID。")
    base = env.get("OPENAI_BASE_URL", "https://api.openai.com/v1")
    try:
        url = urllib.parse.urlsplit(base)
        if url.scheme != "https" or not url.hostname or url.username or url.password or url.query or url.fragment or re.search(r"\s", base):
            raise ValueError()
        url.port  # 检查非法端口
    except ValueError:
        raise LessonError("OPENAI_BASE_URL 仅支持完整 HTTPS 地址，不能含账号、密码、查询参数或片段。")
    seconds = env.get("LLM_TIMEOUT_SECONDS", "30")
    if not re.fullmatch(r"[0-9]+", seconds) or not 1 <= int(seconds) <= 120:
        raise LessonError("LLM_TIMEOUT_SECONDS 必须是 1 到 120 的整数。")
    return {"apiKey": key, "model": model, "endpoint": base.rstrip("/") + "/chat/completions", "timeout": int(seconds)}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def http_failure(status):
    hints = {400: "请检查模型是否支持该请求格式。", 401: "请检查密钥是否正确、过期或被撤销。", 403: "请检查账号权限及服务可用范围。", 404: "请检查 API 基础地址、模型 ID 和访问权限。", 408: "服务请求超时，请稍后手动重试。", 429: "请检查请求频率、额度与余额，稍后手动重试。"}
    hint = hints.get(status, "服务暂时不可用，请稍后手动重试。" if status >= 500 else "调用未成功，请核对服务配置。")
    return LessonError(f"HTTP {status}：{hint}")


def chat(messages, env=None, opener=None):
    config = load_config(env)
    request = urllib.request.Request(config["endpoint"], data=json.dumps({"model": config["model"], "messages": messages}).encode("utf-8"), headers={"Content-Type": "application/json", "Authorization": "Bearer " + config["apiKey"]}, method="POST")
    opener = opener or urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(request, timeout=config["timeout"]) as response:
            try:
                data = json.loads(response.read().decode("utf-8"))
            except (ValueError, UnicodeError):
                raise LessonError("服务返回的内容不是有效 JSON，请核对 API 地址和响应格式。")
    except urllib.error.HTTPError as error:
        raise http_failure(error.code)
    except (socket.timeout, TimeoutError):
        raise LessonError("请求超时，请检查网络或在 1 到 120 秒范围内调整 LLM_TIMEOUT_SECONDS。")
    except urllib.error.URLError as error:
        if isinstance(error.reason, (socket.timeout, TimeoutError)):
            raise LessonError("请求超时，请检查网络或调整 LLM_TIMEOUT_SECONDS。")
        raise LessonError("无法连接服务，请检查网络、HTTPS 地址和代理配置；本例不跟随重定向。")
    try:
        choice = data["choices"][0]
        if choice.get("finish_reason") == "length":
            raise LessonError("回答因长度限制被截断，请缩短输入或检查模型输出限制。")
        if choice["message"].get("refusal"):
            raise LessonError("模型拒绝了本次请求，请检查任务内容。")
        content = choice["message"]["content"]
        if not isinstance(content, str) or not content.strip():
            raise ValueError()
        return content
    except (KeyError, IndexError, TypeError, AttributeError, ValueError):
        raise LessonError("服务未返回非空文本回答，请核对模型和响应结构。")


def main():
    args = sys.argv[1:]
    if len(args) > 1 or any(arg not in ["--dry-run", "--check"] for arg in args):
        raise LessonError("用法：python3 hello-llm.py [--dry-run | --check]")
    if args == ["--dry-run"]:
        print("离线演练：不读取密钥、不发送请求。以下展示请求结构。")
        print(json.dumps({"model": "YOUR_MODEL", "messages": SAMPLE_MESSAGES}, ensure_ascii=False, indent=2))
    elif args == ["--check"]:
        load_config()
        print("配置格式自检通过，未发送请求；密钥有效性、模型权限和余额需在真实调用时确认。")
    else:
        print("模型回答：\n" + chat(SAMPLE_MESSAGES))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error) if isinstance(error, LessonError) else "示例运行失败，请检查本地运行环境。", file=sys.stderr)
        sys.exit(1)
