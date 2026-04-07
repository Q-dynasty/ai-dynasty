def rewrite_query(user_question: str) -> str:
    if "那个" in user_question:
        return "RAG 中检索不到资料时如何改写查询"
    return user_question


def rerank(chunks: list[dict]) -> list[dict]:
    return sorted(chunks, key=lambda item: item["score"], reverse=True)


def optimize_rag(question: str) -> dict:
    rewritten = rewrite_query(question)
    initial_results = [
        {"id": "doc-1", "score": 0.72, "text": "查询改写能提升召回覆盖率。"},
        {"id": "doc-2", "score": 0.91, "text": "重排序让更相关片段排到前面。"},
    ]

    return {
        "original_question": question,
        "rewritten_question": rewritten,
        "final_results": rerank(initial_results),
    }


if __name__ == "__main__":
    print(optimize_rag("那个检索不到怎么办？"))
