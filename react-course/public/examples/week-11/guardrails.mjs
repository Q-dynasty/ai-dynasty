const tools = {
  searchDocs: { riskLevel: "low" },
  createTicket: { riskLevel: "medium" },
  deleteRecord: { riskLevel: "high" },
};

function requireApproval(toolName) {
  return tools[toolName].riskLevel === "high";
}

function executeTool(toolName, input) {
  if (requireApproval(toolName)) {
    return `拦截：${toolName} 需要人工审批，输入为 ${input}`;
  }

  return `执行成功：${toolName}(${input})`;
}

console.log(executeTool("searchDocs", "RAG 评测"));
console.log(executeTool("deleteRecord", "user-123"));
