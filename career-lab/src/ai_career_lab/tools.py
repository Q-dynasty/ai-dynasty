"""Agent 可调用的本地工具。模型只决定调用哪个工具，代码才真正执行。"""

from __future__ import annotations

from .guardrails import GuardrailError, require_approval, risk_level
from .rag import RagStore


class ToolError(Exception):
    """工具参数错误或工具不可用。"""


TOOL_DEFS: dict[str, dict] = {
    "search_docs": {
        "risk": "low",
        "description": "根据关键词检索本地项目文档。",
        "parameters": {
            "type": "object",
            "properties": {"keyword": {"type": "string", "description": "检索关键词"}},
            "required": ["keyword"],
        },
    },
    "create_ticket": {
        "risk": "medium",
        "description": "创建跟进工单。",
        "parameters": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "description": "工单标题"},
                "detail": {"type": "string", "description": "工单详情"},
            },
            "required": ["title", "detail"],
        },
    },
    "delete_record": {
        "risk": "high",
        "description": "教学演示中的高风险拦截工具，不执行真实删除。",
        "parameters": {
            "type": "object",
            "properties": {"record_id": {"type": "string", "description": "记录 ID"}},
            "required": ["record_id"],
        },
    },
}


def _require_string_args(arguments: dict, required: list[str]) -> None:
    if not isinstance(arguments, dict):
        raise ToolError("工具参数必须是 JSON 对象。")
    for key in required:
        value = arguments.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ToolError(f"参数 {key} 必须是非空字符串。")


def search_docs(keyword: str, rag: RagStore | None = None) -> dict:
    if rag is None:
        return {"keyword": keyword, "results": []}
    results = rag.search(keyword)
    return {
        "keyword": keyword,
        "results": [
            {"source": item["source"], "text": item["text"][:120]} for item in results
        ],
    }


def create_ticket(title: str, detail: str, tickets: list[dict] | None = None) -> dict:
    tickets = tickets if tickets is not None else []
    ticket = {"id": f"TICK-{len(tickets) + 1:03d}", "title": title, "detail": detail}
    tickets.append(ticket)
    return ticket


def execute_tool(
    name: str,
    arguments: dict,
    rag: RagStore | None = None,
    tickets: list[dict] | None = None,
    approval: bool = False,
) -> dict:
    if name not in TOOL_DEFS:
        raise ToolError(f"未知工具：{name}")

    level = risk_level(name)
    if require_approval(level) and not approval:
        raise GuardrailError(f"工具 {name} 属于高风险操作，需要人工审批。")
    if name == "delete_record":
        raise GuardrailError("教学版本不提供真实删除能力。")

    if name == "search_docs":
        _require_string_args(arguments, ["keyword"])
        return search_docs(arguments["keyword"], rag=rag)

    if name == "create_ticket":
        _require_string_args(arguments, ["title", "detail"])
        return create_ticket(arguments["title"], arguments["detail"], tickets=tickets)

    raise ToolError(f"工具 {name} 尚未实现。")
