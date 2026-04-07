function planNextStep(state) {
  if (state.steps.length === 0) return "先检索资料";
  if (state.steps.length === 1) return "整理优化建议";
  return "输出最终结果";
}

function executeStep(step) {
  if (step.includes("检索")) return "找到 5 条资料";
  if (step.includes("整理")) return "已形成 3 条优化建议";
  return "最终结果已输出";
}

function runAgent(goal, maxSteps = 3) {
  const state = { goal, steps: [], observations: [], done: false };

  while (!state.done && state.steps.length < maxSteps) {
    const step = planNextStep(state);
    const observation = executeStep(step);
    state.steps.push(step);
    state.observations.push(observation);

    if (step.includes("最终结果")) {
      state.done = true;
    }
  }

  return state;
}

console.log(runAgent("生成知识库优化方案"));
