"""模型客户端：离线演示模型和 OpenAI 兼容 HTTP 客户端。"""

from __future__ import annotations

import json
import socket
import urllib.error
import urllib.request

from .config import AppConfig


class ModelError(Exception):
    """模型调用失败或返回结构不合法。"""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class MockModel:
    """离线模型：不访问网络，用于跑通课程链路和测试。"""

    def chat(self, messages: list[dict], tools: list[dict] | None = None) -> dict:
        last = messages[-1].get("content", "") if messages else ""
        return {
            "role": "assistant",
            "content": f"【离线演示】已根据当前上下文形成回答：{last}",
            "tool_calls": [],
        }


class HttpClient:
    """调用 OpenAI 兼容的 Chat Completions 接口。"""

    def __init__(self, config: AppConfig):
        self.config = config

    def chat(self, messages: list[dict], tools: list[dict] | None = None) -> dict:
        payload: dict = {"model": self.config.model, "messages": messages}
        if tools:
            payload["tools"] = tools

        request = urllib.request.Request(
            f"{self.config.base_url}/chat/completions",
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.config.api_key}",
            },
            method="POST",
        )
        opener = urllib.request.build_opener(_NoRedirect())

        try:
            with opener.open(request, timeout=self.config.timeout) as response:
                data = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise ModelError(f"HTTP {exc.code}：请检查密钥、模型名、权限和余额。") from exc
        except (socket.timeout, TimeoutError):
            raise ModelError("请求超时，请检查网络或调整超时时间。") from exc
        except urllib.error.URLError as exc:
            raise ModelError("无法连接模型服务，请检查网络、代理和 API 地址。") from exc
        except (ValueError, UnicodeError) as exc:
            raise ModelError("模型返回的内容不是有效 JSON。") from exc

        try:
            message = data["choices"][0]["message"]
            content = message.get("content")
        except (KeyError, IndexError, TypeError) as exc:
            raise ModelError("模型响应结构不完整。") from exc

        if not isinstance(content, str) or not content.strip():
            raise ModelError("模型返回为空，可调整提示词、max_tokens 或稍后重试。")
        return message


def create_model(config: AppConfig):
    if config.dry_run:
        return MockModel()
    return HttpClient(config)
