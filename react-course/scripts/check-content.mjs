import { access, readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { weeks } from "../src/data/courseData.mjs";
import { stages, weekGuides } from "../src/data/learningContent.mjs";
import { demoRegistry } from "../src/data/demoRegistry.mjs";
import { learningPaths, capabilityMap } from "../src/data/capabilityData.mjs";
import { frontierTopics } from "../src/data/frontierContent.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
import { weeks as publishedCatalog } from "../src/data/courseCatalog.mjs";
import { catalog } from "./catalog.mjs";
import { quizCounts } from "../src/data/learningCatalog.mjs";
assert.deepEqual(publishedCatalog, JSON.parse(JSON.stringify(catalog)), "请运行 npm run sync:catalog 更新目录");
for (const week of weeks) assert.equal(quizCounts[week.id], weekGuides[week.id].questions.length);
const weekIds = weeks.map((w) => w.id);
const lessonIds = weeks.flatMap((w) => w.lessons.map((l) => l.id));
assert.equal(new Set(weekIds).size, weeks.length, "周次 ID 重复");
assert.equal(new Set(lessonIds).size, lessonIds.length, "课时 ID 重复");
assert.equal(
  stages.flatMap((s) => s.weekIds).length,
  weeks.length,
  "阶段需要完整覆盖课程",
);
assert.equal(
  new Set(stages.flatMap((s) => s.weekIds)).size,
  weeks.length,
  "阶段不能重复周次",
);
for (const stage of stages)
  assert(
    stage.weekIds.every((id) => weekIds.includes(id)) &&
      stage.criteria.length >= 3,
  );
for (const path of learningPaths)
  assert(
    path.weekIds.every((id) => weekIds.includes(id)),
    "路径引用未知周次",
  );
for (const role of capabilityMap)
  for (const skill of role.capabilities)
    assert(
      skill.lessonIds.every((id) => lessonIds.includes(id)),
      "能力引用未知课时",
    );
for (const week of weeks) {
  assert(
    weekGuides[week.id]?.principle && weekGuides[week.id]?.case,
    `${week.id} 缺少教学内容`,
  );
  for (const [question, options, correct, explanation] of weekGuides[week.id]
    .questions)
    assert(question && options.length === 3 && options[correct] && explanation);
  const demo = demoRegistry[week.id];
  assert(demo, `${week.id} 缺少实验`);
  const result = demo.run({ input: demo.defaultInput, previousRuns: [] });
  assert.notEqual(result, undefined, `${week.id} 实验无输出`);
  for (const path of [
    ...Object.values(demo.exampleFiles),
    ...(demo.supportFiles || []).map((file) => file.path),
    ...(demo.setupGuide ? [demo.setupGuide] : []),
  ]) {
    await access(resolve(root, `public/${path.replace(/^\//, "")}`));
    const published = await readFile(
      resolve(root, `public/${path.replace(/^\//, "")}`),
      "utf8",
    );
    const original = await readFile(
      resolve(root, `../${path.replace(/^\//, "")}`),
      "utf8",
    );
    assert.equal(published, original, `${path} 发布副本未同步`);
  }
  const suffix = week.id.replace("week-", "").padStart(2, "0");
  const answer = await readFile(
    resolve(root, `public/homework-answers/week-${suffix}.md`),
    "utf8",
  );
  assert(answer.trim().length > 20, "作业答案为空");
  const originalAnswer = await readFile(
    resolve(root, `../examples/week-${suffix}/homework-answer.md`),
    "utf8",
  );
  assert.equal(answer, originalAnswer, `${week.id} 作业答案未同步`);
}
for (const topic of frontierTopics) {
  assert(
    new URL(topic.url).protocol === "https:" &&
      weekIds.includes(topic.weekId) &&
      /^\d{4}-\d{2}-\d{2}$/.test(topic.checkedAt),
  );
}
async function checkPublic(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    assert(
      !entry.name.startsWith(".") &&
        entry.name !== "__pycache__" &&
        !entry.name.endsWith(".pyc"),
      `不应发布 ${entry.name}`,
    );
    if (entry.isDirectory()) await checkPublic(resolve(dir, entry.name));
  }
}
await checkPublic(resolve(root, "public"));
assert.equal(
  await readFile(resolve(root, "src/utils/planValidation.mjs"), "utf8"),
  await readFile(
    resolve(root, "../examples/week-03/plan-validation.mjs"),
    "utf8",
  ),
  "网页校验器与下载模块未同步",
);
assert.equal(
  await readFile(resolve(root, "src/utils/promptTemplate.mjs"), "utf8"),
  await readFile(resolve(root, "../examples/week-02/prompt-template-lib.mjs"), "utf8"),
  "网页提示词检查与下载模块未同步",
);
console.log(
  `内容检查通过：${weeks.length} 周 / ${lessonIds.length} 课 / ${stages.length} 阶段 / ${frontierTopics.length} 前沿专题，实验、答案与资源引用完整。`,
);
