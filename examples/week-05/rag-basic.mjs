const docs = [
  "RAG 的第一步是切块。",
  "每个块都应该带来源信息。",
  "回答时最好附带引用，避免用户不知依据来自哪里。",
];

function retrieve(question) {
  console.log("检索问题：", question);
  return docs.slice(0, 2);
}

function buildRagPrompt(question) {
  const contexts = retrieve(question);
  return [
    "请严格基于以下资料回答，不确定就明确说不知道。",
    ...contexts.map((item, index) => `资料${index + 1}: ${item}`),
    `问题: ${question}`,
  ].join("\n\n");
}

const prompt = buildRagPrompt("为什么 RAG 要附带引用？");
console.log(prompt);
