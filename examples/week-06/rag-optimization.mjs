function rewriteQuery(userQuestion) {
  if (userQuestion.includes("那个")) {
    return "RAG 中检索不到资料时如何改写查询";
  }

  return userQuestion;
}

function rerank(chunks) {
  return chunks.sort((a, b) => b.score - a.score);
}

function optimizeRag(question) {
  const rewritten = rewriteQuery(question);
  const initialResults = [
    { id: "doc-1", score: 0.72, text: "查询改写能提升召回覆盖率。" },
    { id: "doc-2", score: 0.91, text: "重排序让更相关片段排到前面。" },
  ];

  return {
    originalQuestion: question,
    rewrittenQuestion: rewritten,
    finalResults: rerank(initialResults),
  };
}

console.log(optimizeRag("那个检索不到怎么办？"));
