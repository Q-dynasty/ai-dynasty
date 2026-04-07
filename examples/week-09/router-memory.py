def route_model(task: str) -> str:
    if len(task) > 40 or "方案" in task:
        return "high_reasoning_model"
    return "fast_low_cost_model"


def summarize_history(history: list[str]) -> str:
    return "；".join(history[-3:])


if __name__ == "__main__":
    task = "请基于前面的讨论生成一个完整的知识助手优化方案"
    history = ["讨论了 RAG", "讨论了引用", "讨论了工具调用", "讨论了评测"]

    print(
        {
            "task": task,
            "model": route_model(task),
            "memory_summary": summarize_history(history),
        }
    )
