function validatePlan(data) {
  if (!data || typeof data !== "object") {
    throw new Error("结果不是对象");
  }

  const requiredKeys = ["title", "priority", "tasks"];
  for (const key of requiredKeys) {
    if (!(key in data)) {
      throw new Error(`缺少字段: ${key}`);
    }
  }

  if (!["low", "medium", "high"].includes(data.priority)) {
    throw new Error("priority 不合法");
  }

  if (!Array.isArray(data.tasks)) {
    throw new Error("tasks 必须是数组");
  }

  return data;
}

function main() {
  const fakeModelOutput = `{
    "title": "企业知识助手",
    "priority": "high",
    "tasks": ["接入模型", "做文档切块", "实现检索问答"]
  }`;

  const parsed = JSON.parse(fakeModelOutput);
  const validPlan = validatePlan(parsed);

  console.log("校验通过：");
  console.log(validPlan);
}

main();
