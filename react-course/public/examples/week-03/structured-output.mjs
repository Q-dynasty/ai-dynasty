// 无需密钥，不发送网络请求。默认运行合法示例，也可以从标准输入读取你自己的 JSON：
// node structured-output.mjs --stdin < plan.json
// 请同时下载同目录 plan-validation.mjs。
import { readFileSync } from "node:fs";
import { inspectPlan } from "./plan-validation.mjs";

const example =
  '{"title":"企业知识助手","priority":"high","tasks":["接入模型","做文档切块","实现检索问答"]}';
const raw = process.argv.includes("--stdin")
  ? readFileSync(0, "utf8")
  : example;
const result = inspectPlan(raw);
console.log(JSON.stringify(result, null, 2));
if (!result.valid) process.exitCode = 1;
