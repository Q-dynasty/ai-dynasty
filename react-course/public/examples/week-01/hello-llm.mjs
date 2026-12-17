// Node.js 22.12+，无需第三方包。先运行 --dry-run，再 --check，最后真实调用。
import { pathToFileURL } from "node:url";

export class LessonError extends Error {}
export const sampleMessages = [
  {
    role: "system",
    content: "你是一名 AI 助教，要把复杂概念讲得清楚、准确、通俗。",
  },
  { role: "user", content: "请用 3 句话解释什么是大语言模型。" },
];

export function loadConfig(env = process.env) {
  const apiKey = (env.OPENAI_API_KEY || "").trim();
  if (!apiKey || apiKey === "YOUR_API_KEY" || /\s/.test(apiKey))
    throw new LessonError(
      "请先配置有效格式的 OPENAI_API_KEY；不要把密钥写进代码或作业。",
    );
  const model = (env.LLM_MODEL || "").trim();
  if (!model || model === "YOUR_MODEL" || /\s/.test(model))
    throw new LessonError(
      "请设置 LLM_MODEL 为供应商提供且你的账号有权使用的模型 ID。",
    );
  let url;
  try {
    url = new URL(env.OPENAI_BASE_URL || "https://api.openai.com/v1");
  } catch {
    throw new LessonError("OPENAI_BASE_URL 必须是完整的 HTTPS API 基础地址。");
  }
  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new LessonError(
      "OPENAI_BASE_URL 仅支持 HTTPS，不能含账号、密码、查询参数或片段。",
    );
  const seconds = env.LLM_TIMEOUT_SECONDS || "30";
  if (!/^\d+$/.test(seconds) || Number(seconds) < 1 || Number(seconds) > 120)
    throw new LessonError("LLM_TIMEOUT_SECONDS 必须是 1 到 120 的整数。");
  return {
    apiKey,
    model,
    endpoint: `${url.href.replace(/\/+$/, "")}/chat/completions`,
    timeoutMs: Number(seconds) * 1000,
  };
}

export function httpFailure(status) {
  const hints = {
    400: "请检查模型是否支持该请求格式。",
    401: "请检查密钥是否正确、过期或被撤销。",
    403: "请检查账号权限及服务可用范围。",
    404: "请检查 API 基础地址、模型 ID 和访问权限。",
    408: "服务请求超时，请稍后手动重试。",
    429: "请检查请求频率、额度与余额，稍后手动重试。",
  };
  return new LessonError(
    `HTTP ${status}：${hints[status] || (status >= 500 ? "服务暂时不可用，请稍后手动重试。" : "调用未成功，请核对服务配置。")}`,
  );
}

export async function chat(messages, env = process.env, send = fetch) {
  const config = loadConfig(env); // 先自检，配置错误不发送请求。
  const signal = AbortSignal.timeout(config.timeoutMs);
  try {
    const response = await send(config.endpoint, {
      method: "POST",
      redirect: "error",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({ model: config.model, messages }),
    });
    if (!response.ok) throw httpFailure(response.status);
    let data;
    try {
      data = await response.json();
    } catch (error) {
      if (signal.aborted) throw error;
      throw new LessonError(
        "服务返回的内容不是有效 JSON，请核对 API 地址和响应格式。",
      );
    }
    const choice = data?.choices?.[0];
    if (choice?.finish_reason === "length")
      throw new LessonError(
        "回答因长度限制被截断，请缩短输入或检查模型输出限制。",
      );
    if (choice?.message?.refusal)
      throw new LessonError("模型拒绝了本次请求，请检查任务内容。");
    const content = choice?.message?.content;
    if (typeof content !== "string" || !content.trim())
      throw new LessonError("服务未返回非空文本回答，请核对模型和响应结构。");
    return content;
  } catch (error) {
    if (error instanceof LessonError) throw error;
    if (
      signal.aborted ||
      error?.name === "TimeoutError" ||
      error?.name === "AbortError"
    )
      throw new LessonError(
        "请求超时，请检查网络或在 1 到 120 秒范围内调整 LLM_TIMEOUT_SECONDS。",
      );
    throw new LessonError(
      "无法连接服务，请检查网络、HTTPS 地址和代理配置；本例不跟随重定向。",
    );
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (
    args.some((arg) => !["--dry-run", "--check"].includes(arg)) ||
    args.length > 1
  )
    throw new LessonError("用法：node hello-llm.mjs [--dry-run | --check]");
  if (args[0] === "--dry-run") {
    console.log("离线演练：不读取密钥、不发送请求。以下展示请求结构。");
    console.log(
      JSON.stringify(
        { model: "YOUR_MODEL", messages: sampleMessages },
        null,
        2,
      ),
    );
    return;
  }
  if (args[0] === "--check") {
    loadConfig();
    console.log(
      "配置格式自检通过，未发送请求；密钥有效性、模型权限和余额需在真实调用时确认。",
    );
    return;
  }
  console.log("模型回答：\n" + (await chat(sampleMessages)));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    console.error(
      error instanceof LessonError
        ? error.message
        : "示例运行失败，请检查本地运行环境。",
    );
    process.exitCode = 1;
  });
