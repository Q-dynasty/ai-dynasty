function routeModel(task) {
  if (task.length > 40 || task.includes("方案")) {
    return "high_reasoning_model";
  }

  return "fast_low_cost_model";
}

function summarizeHistory(history) {
  return history.slice(-3).join("；");
}

const task = "请基于前面的讨论生成一个完整的知识助手优化方案";
const history = ["讨论了 RAG", "讨论了引用", "讨论了工具调用", "讨论了评测"];

console.log({
  task,
  model: routeModel(task),
  memorySummary: summarizeHistory(history),
});
