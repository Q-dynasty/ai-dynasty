// 实际执行下载脚本，验证网页、Node、Python 输出和失败退出状态一致。
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { inspectPlan } from "../src/utils/planValidation.mjs";
import { inspectPrompt, meetingPrompt } from "../src/utils/promptTemplate.mjs";
const root = fileURLToPath(new URL("..", import.meta.url));
const jsonCases = [
  '{"title":"知识助手","priority":"high","tasks":["查证"]}',
  '{"title":"任务",}',
  "null",
  "[]",
  "{}",
  '{"title":"","priority":"urgent","tasks":["检索",42]}',
  '{"title":"任务","priority":"low","tasks":[]}',
  '{"title":"任务","priority":"low","tasks":"检索"}',
  '{"title":"任务","priority":"low","tasks":[false,""]}',
  '{"title":"任务","priority":"low","tasks":["查证"],"extra":1}',
  '{"title":"任务","priority":true,"tasks":["查证"]}',
  '{"title":"任务","priority":"low","tasks":[NaN]}',
];
const promptCases = [
  meetingPrompt,
  "",
  "帮我总结会议纪要",
  meetingPrompt.split("\n").slice(0, 3).join("\n"),
  "格式：   \n" + meetingPrompt,
  meetingPrompt.replace("格式：", "格式:"),
  meetingPrompt.split("\n").reverse().join("\r\n"),
  meetingPrompt + "\n其他：多余字段",
];

function compareFiles(directory, filenames, inspect, cases) {
  const commands = [process.execPath, process.env.PYTHON || "python3"];
  for (const raw of cases) {
    const expected = inspect(raw);
    for (const [index, file] of filenames.entries()) {
      const result = spawnSync(
        commands[index],
        [`${root}/public/examples/${directory}/${file}`, "--stdin"],
        {
          input: raw,
          encoding: "utf8",
          timeout: 5000,
          env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
        },
      );
      assert.ifError(result.error);
      assert.equal(result.status, expected.valid ? 0 : 1, `${file} 退出状态错误: ${result.stderr}`);
      assert.deepEqual(JSON.parse(result.stdout), expected, `${file} 输出与网页不一致，输入 ${raw}`);
    }
  }
}

compareFiles("week-02", ["prompt-template.mjs", "prompt-template.py"], inspectPrompt, promptCases);
compareFiles("week-03", ["structured-output.mjs", "structured-output.py"], inspectPlan, jsonCases);
console.log(
  `校验实例一致性通过：${promptCases.length} 个提示词和 ${jsonCases.length} 个 JSON 输入的网页、Node、Python 结果和退出状态一致。`,
);
