class ModelGateway {
  constructor() {
    this.cache = new Map();
  }

  route(task) {
    if (task.includes("复杂") || task.includes("方案")) {
      return "high_reasoning_model";
    }

    return "fast_low_cost_model";
  }

  async run(task) {
    const cacheKey = task;
    if (this.cache.has(cacheKey)) {
      return { source: "cache", result: this.cache.get(cacheKey) };
    }

    const model = this.route(task);
    const result = `[${model}] 处理完成：${task}`;
    this.cache.set(cacheKey, result);
    return { source: "live", result };
  }
}

async function main() {
  const gateway = new ModelGateway();
  console.log(await gateway.run("生成复杂知识助手方案"));
  console.log(await gateway.run("生成复杂知识助手方案"));
}

main().catch(console.error);
