const knowledgeBase = [
  { id: "doc-1", text: "退款申请需要提供订单号和付款截图。", embedding: [0.92, 0.12, 0.08] },
  { id: "doc-2", text: "发票申请通常在付款成功后提交。", embedding: [0.71, 0.22, 0.16] },
  { id: "doc-3", text: "取消订单后，退款会在 3 到 7 个工作日内到账。", embedding: [0.9, 0.18, 0.14] },
];

function cosineSimilarity(left, right) {
  const dot = left.reduce((sum, value, index) => sum + value * right[index], 0);
  const leftNorm = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightNorm = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));
  return dot / (leftNorm * rightNorm);
}

function fakeEmbedText() {
  return [0.91, 0.15, 0.1];
}

function search(question, topK = 2) {
  const queryEmbedding = fakeEmbedText(question);
  return knowledgeBase
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

console.log(search("退款多久到账"));
