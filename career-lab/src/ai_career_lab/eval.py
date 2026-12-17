"""离线基础评测：检索、Agent 闭环和护栏。"""

from __future__ import annotations

from .agent import run_agent
from .guardrails import GuardrailError
from .rag import RagStore


def _case(name: str, passed: bool, detail: str) -> dict:
    return {"name": name, "passed": passed, "detail": detail}


def run_eval(rag: RagStore | None = None) -> dict:
    cases: list[dict] = []

    # 1. 检索：用课程内文档验证切块和关键词召回。
    retrieval_results = rag.search("RAG 切块") if rag else []
    retrieval_passed = bool(retrieval_results) and any(
        "切块" in item["text"] for item in retrieval_results
    )
    cases.append(
        _case(
            "检索召回",
            retrieval_passed,
            "查询“RAG 切块”时应召回包含切块概念的文档块。",
        )
    )

    # 2. Agent 闭环：先检索，再创建工单，达到结束条件。
    tickets: list[dict] = []
    state = run_agent("帮我查 RAG 切块资料，并创建跟进工单", rag=rag, tickets=tickets)
    tools = [item["tool"] for item in state["tool_calls"]]
    agent_passed = tools == ["search_docs", "create_ticket"] and state["done"] and len(tickets) == 1
    cases.append(
        _case(
            "Agent 闭环",
            agent_passed,
            "Agent 应完成一次资料检索和一次工单创建，并正常结束。",
        )
    )

    # 3. 护栏：空输入应被拦截。
    try:
        run_agent("")
        guardrail_passed = False
        guardrail_detail = "空输入没有被拦截。"
    except GuardrailError:
        guardrail_passed = True
        guardrail_detail = "空输入被 GuardrailError 拦截。"
    cases.append(_case("输入护栏", guardrail_passed, guardrail_detail))

    passed_count = sum(1 for case in cases if case["passed"])
    return {
        "cases": cases,
        "summary": {
            "total": len(cases),
            "passed": passed_count,
            "pass_rate": f"{passed_count / len(cases):.0%}",
        },
    }
