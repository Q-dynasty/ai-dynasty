const tools = {
  searchDocs(input) {
    return `找到与“${input}”相关的 2 篇内部文档`;
  },
  createTicket(input) {
    return `已创建工单：${input}`;
  },
};

function planAction(task) {
  if (task.includes("工单")) {
    return { tool: "createTicket", input: "RAG 优化方案跟进" };
  }

  return { tool: "searchDocs", input: "RAG 切块策略" };
}

function main() {
  const plan = planAction("帮我查资料并建工单");
  const result = tools[plan.tool](plan.input);
  console.log({ plan, result });
}

main();
