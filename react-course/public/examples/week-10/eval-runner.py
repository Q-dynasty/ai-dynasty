test_set = [
    {"question": "RAG 为什么需要切块？", "expected_keyword": "切块"},
    {"question": "为什么结构化输出重要？", "expected_keyword": "JSON"},
]


def fake_answer(question: str) -> str:
    if "切块" in question:
        return "因为文档需要切块后再做检索。"
    return "因为结构化输出便于程序解析 JSON。"


def run_eval():
    rows = []
    for item in test_set:
        answer = fake_answer(item["question"])
        passed = item["expected_keyword"] in answer
        rows.append({**item, "answer": answer, "passed": passed})
    return rows


if __name__ == "__main__":
    for row in run_eval():
        print(row)
