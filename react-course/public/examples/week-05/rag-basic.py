docs = [
    "RAG 的第一步是切块。",
    "每个块都应该带来源信息。",
    "回答时最好附带引用，避免用户不知依据来自哪里。",
]


def retrieve(question: str):
    print("检索问题：", question)
    return docs[:2]


def build_rag_prompt(question: str) -> str:
    contexts = retrieve(question)
    lines = ["请严格基于以下资料回答，不确定就明确说不知道。"]
    for index, item in enumerate(contexts, start=1):
        lines.append(f"资料{index}: {item}")
    lines.append(f"问题: {question}")
    return "\n\n".join(lines)


if __name__ == "__main__":
    prompt = build_rag_prompt("为什么 RAG 要附带引用？")
    print(prompt)
