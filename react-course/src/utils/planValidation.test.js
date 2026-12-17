import { inspectPlan } from "./planValidation.mjs";

test.each([
  ['{"title":"任务","priority":"high","tasks":["检索"]}', "passed", []],
  ['{"title":"任务",}', "syntax", ["$"]],
  ["[]", "schema", ["$"]],
  ["null", "schema", ["$"]],
  ["{}", "schema", ["title", "priority", "tasks"]],
  [
    '{"title":42,"priority":"urgent","tasks":["检索",false,""]}',
    "schema",
    ["title", "priority", "tasks[1]", "tasks[2]"],
  ],
  ['{"title":"任务","priority":"low","tasks":[]}', "schema", ["tasks"]],
  [
    '{"title":"任务","priority":"low","tasks":["检索"],"extra":true}',
    "schema",
    ["extra"],
  ],
])("returns actionable validation results: %s", (raw, stage, fields) => {
  const result = inspectPlan(raw);
  expect(result.stage).toBe(stage);
  expect(result.valid).toBe(stage === "passed");
  expect(result.errors.map((error) => error.field)).toEqual(fields);
});
