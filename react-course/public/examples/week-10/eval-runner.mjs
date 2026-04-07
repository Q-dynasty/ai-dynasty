const testSet = [
  {
    question: "RAG 为什么需要切块？",
    expectedKeyword: "切块",
  },
  {
    question: "为什么结构化输出重要？",
    expectedKeyword: "JSON",
  },
];

function fakeAnswer(question) {
  if (question.includes("切块")) return "因为文档需要切块后再做检索。";
  return "因为结构化输出便于程序解析 JSON。";
}

function runEval() {
  return testSet.map((item) => {
    const answer = fakeAnswer(item.question);
    const passed = answer.includes(item.expectedKeyword);
    return { ...item, answer, passed };
  });
}

console.table(runEval());
