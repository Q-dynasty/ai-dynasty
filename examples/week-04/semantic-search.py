from math import sqrt

knowledge_base = [
    {"id": "doc-1", "text": "退款申请需要提供订单号和付款截图。", "embedding": [0.92, 0.12, 0.08]},
    {"id": "doc-2", "text": "发票申请通常在付款成功后提交。", "embedding": [0.71, 0.22, 0.16]},
    {"id": "doc-3", "text": "取消订单后，退款会在 3 到 7 个工作日内到账。", "embedding": [0.9, 0.18, 0.14]},
]


def cosine_similarity(left, right):
    dot = sum(value * right[index] for index, value in enumerate(left))
    left_norm = sqrt(sum(value * value for value in left))
    right_norm = sqrt(sum(value * value for value in right))
    return dot / (left_norm * right_norm)


def fake_embed_text(_: str):
    return [0.91, 0.15, 0.1]


def search(question: str, top_k: int = 2):
    query_embedding = fake_embed_text(question)
    ranked = []
    for chunk in knowledge_base:
        score = cosine_similarity(query_embedding, chunk["embedding"])
        ranked.append({**chunk, "score": score})
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return ranked[:top_k]


if __name__ == "__main__":
    print(search("退款多久到账"))
