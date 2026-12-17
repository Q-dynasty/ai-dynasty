// 所有服务结果通过替身注入，不访问供应商，不读取真实密钥。
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  chat,
  loadConfig,
  sampleMessages,
} from "../public/examples/week-01/hello-llm.mjs";
const env = {
  OPENAI_API_KEY: "fixture-key-only",
  LLM_MODEL: "fixture-model",
  LLM_TIMEOUT_SECONDS: "1",
};
let count = 0;
for (const override of [
  { OPENAI_API_KEY: "" },
  { LLM_MODEL: "YOUR_MODEL" },
  { OPENAI_API_KEY: "key\ninjection" },
  { OPENAI_BASE_URL: "http://example.com/v1" },
  { OPENAI_BASE_URL: "https://user:pass@example.com" },
  { OPENAI_BASE_URL: "https://example.com?key=secret" },
  { LLM_TIMEOUT_SECONDS: "0" },
  { LLM_TIMEOUT_SECONDS: "121" },
  { LLM_TIMEOUT_SECONDS: "NaN" },
]) {
  await assert.rejects(
    () =>
      chat(sampleMessages, { ...env, ...override }, () => {
        throw new Error("不应发送请求");
      }),
    (error) => !error.message.includes("不应发送请求"),
  );
  count++;
}
const text = await chat(sampleMessages, env, async (url, options) => {
  assert.equal(url, "https://api.openai.com/v1/chat/completions");
  assert.equal(options.redirect, "error");
  assert.equal(options.headers.Authorization, "Bearer fixture-key-only");
  assert.deepEqual(JSON.parse(options.body), {
    model: "fixture-model",
    messages: sampleMessages,
  });
  assert(options.signal instanceof AbortSignal);
  return {
    ok: true,
    json: async () => ({ choices: [{ message: { content: "测试回答" } }] }),
  };
});
assert.equal(text, "测试回答");
count++;
for (const status of [400, 401, 403, 404, 429, 500, 302]) {
  await assert.rejects(
    () =>
      chat(sampleMessages, env, async () => ({
        ok: false,
        status,
        json: () => {
          throw new Error("不要读取错误正文");
        },
      })),
    new RegExp(`HTTP ${status}`),
  );
  count++;
}
for (const data of [
  null,
  {},
  { choices: [] },
  { choices: [{ message: { content: "" } }] },
  { choices: [{ finish_reason: "length", message: { content: "部分回答" } }] },
  { choices: [{ message: { refusal: "拒绝", content: null } }] },
]) {
  await assert.rejects(() =>
    chat(sampleMessages, env, async () => ({
      ok: true,
      json: async () => data,
    })),
  );
  count++;
}
await assert.rejects(
  () =>
    chat(sampleMessages, env, async () => ({
      ok: true,
      json: async () => {
        throw new SyntaxError("含敏感信息的坏正文");
      },
    })),
  /不是有效 JSON/,
);
count++;
await assert.rejects(
  () =>
    chat(sampleMessages, env, async () => {
      throw new Error("含敏感信息的连接错误");
    }),
  (error) =>
    error.message.includes("无法连接") && !error.message.includes("敏感信息"),
);
count++;
const keepAlive = setInterval(() => {}, 2000);
try {
  await assert.rejects(
    () =>
      chat(
        sampleMessages,
        env,
        async (_url, options) =>
          new Promise((_resolve, reject) =>
            options.signal.addEventListener("abort", () =>
              reject(options.signal.reason),
            ),
          ),
      ),
    /请求超时/,
  );
  count++;
} finally {
  clearInterval(keepAlive);
}
assert.equal(
  loadConfig({ ...env, OPENAI_BASE_URL: "https://example.com/v1/" }).endpoint,
  "https://example.com/v1/chat/completions",
);
count++;
const root = fileURLToPath(new URL("..", import.meta.url));
for (const [command, file] of [
  [process.execPath, "hello-llm.mjs"],
  [process.env.PYTHON || "python3", "hello-llm.py"],
]) {
  const script = `${root}/public/examples/week-01/${file}`;
  const cleanEnv = {
    PATH: process.env.PATH,
    PYTHONDONTWRITEBYTECODE: "1",
    OPENAI_API_KEY: "",
    LLM_MODEL: "",
  };
  const dry = spawnSync(command, [script, "--dry-run"], {
    env: { ...cleanEnv, OPENAI_API_KEY: "fixture-must-not-print" },
    encoding: "utf8",
    timeout: 5000,
  });
  assert.ifError(dry.error);
  assert.equal(dry.status, 0, dry.stderr);
  assert(dry.stdout.includes("离线演练"));
  assert(!dry.stdout.includes("fixture-must-not-print"));
  const bad = spawnSync(command, [script, "--check"], {
    env: cleanEnv,
    encoding: "utf8",
    timeout: 5000,
  });
  assert.equal(bad.status, 1);
  assert(bad.stderr.includes("OPENAI_API_KEY"));
  const good = spawnSync(command, [script, "--check"], {
    env: { ...cleanEnv, ...env },
    encoding: "utf8",
    timeout: 5000,
  });
  assert.equal(good.status, 0, good.stderr);
  assert(good.stdout.includes("未发送请求"));
  count += 3;
}
const python = spawnSync(
  process.env.PYTHON || "python3",
  [`${root}/scripts/check-api-example.py`],
  {
    env: { PATH: process.env.PATH, PYTHONDONTWRITEBYTECODE: "1" },
    encoding: "utf8",
    timeout: 10000,
  },
);
assert.ifError(python.error);
assert.equal(python.status, 0, python.stderr);
console.log(python.stdout.trim());
console.log(`Node 与 CLI 离线检查通过：${count} 个场景；没有访问真实供应商。`);
