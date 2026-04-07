function buildPrompt(input) {
  return [
    "你是一名资深技术导师。",
    "任务：把用户需求改写成一个适合交给大模型执行的 Prompt。",
    "约束：输出必须分为角色、目标、约束、输出格式 4 个部分。",
    `用户原始需求：${input}`,
  ].join("\n");
}

function main() {
  const rawRequirement = "帮我总结会议纪要，并提炼待办事项";
  const prompt = buildPrompt(rawRequirement);

  console.log("原始需求：");
  console.log(rawRequirement);
  console.log("\n改写后的 Prompt 模板：\n");
  console.log(prompt);
}

main();
