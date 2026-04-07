tools = {
    "searchDocs": {"riskLevel": "low"},
    "createTicket": {"riskLevel": "medium"},
    "deleteRecord": {"riskLevel": "high"},
}


def require_approval(tool_name: str) -> bool:
    return tools[tool_name]["riskLevel"] == "high"


def execute_tool(tool_name: str, user_input: str) -> str:
    if require_approval(tool_name):
        return f"拦截：{tool_name} 需要人工审批，输入为 {user_input}"
    return f"执行成功：{tool_name}({user_input})"


if __name__ == "__main__":
    print(execute_tool("searchDocs", "RAG 评测"))
    print(execute_tool("deleteRecord", "user-123"))
