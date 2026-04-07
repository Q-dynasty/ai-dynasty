def search_docs(user_input: str) -> str:
    return f"找到与“{user_input}”相关的 2 篇内部文档"


def create_ticket(user_input: str) -> str:
    return f"已创建工单：{user_input}"


def plan_action(task: str) -> dict:
    if "工单" in task:
        return {"tool": "create_ticket", "input": "RAG 优化方案跟进"}
    return {"tool": "search_docs", "input": "RAG 切块策略"}


if __name__ == "__main__":
    plan = plan_action("帮我查资料并建工单")
    if plan["tool"] == "create_ticket":
      result = create_ticket(plan["input"])
    else:
      result = search_docs(plan["input"])

    print({"plan": plan, "result": result})
