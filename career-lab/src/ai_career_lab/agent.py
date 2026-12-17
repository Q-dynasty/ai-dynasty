"""最小 Agent 循环：规划、工具执行、观察、结束。"""

from __future__ import annotations

import re

from .guardrails import GuardrailError, validate_input
from .rag import RagStore
from .tools import execute_tool

_STOPWORDS = {
    "帮我", "一下", "资料", "文档", "问题", "请", "进行", "跟进",
    "the", "a", "an", "and", "or", "to", "of",
}


def extract_keyword(goal: str) -> str:
    english_terms = re.findall(r"[A-Za-z0-9_]+", goal.lower())
    for term in english_terms:
        if term not in _STOPWORDS:
            return term

    chinese_chars = [
        char
        for char in re.findall(r"[\u4e00-\u9fff]", goal)
        if char not in "帮我一下请进行跟进"
    ]
    if chinese_chars:
        return "".join(chinese_chars[:4])
    return goal[:20]


def decide_next_action(state: dict) -> dict | None:
    calls = state["tool_calls"]
    if len(calls) == 0:
        return {
            "tool": "search_docs",
            "arguments": {"keyword": extract_keyword(state["goal"])},
        }
    if len(calls) == 1:
        return {
            "tool": "create_ticket",
            "arguments": {
                "title": f"跟进：{state['goal'][:40]}",
                "detail": "基于检索结果形成后续跟进事项。",
            },
        }
    return None


def run_agent(
    goal: str,
    rag: RagStore | None = None,
    tickets: list[dict] | None = None,
    max_steps: int = 3,
    approval: bool = False,
) -> dict:
    validate_input(goal)
    tickets = tickets if tickets is not None else []
    state: dict = {
        "goal": goal,
        "steps": [],
        "observations": [],
        "tool_calls": [],
        "done": False,
        "final_answer": "",
    }

    for _ in range(max_steps):
        action = decide_next_action(state)
        if action is None:
            break

        result = execute_tool(
            action["tool"],
            action["arguments"],
            rag=rag,
            tickets=tickets,
            approval=approval,
        )
        state["steps"].append(action)
        state["observations"].append(result)
        state["tool_calls"].append(
            {"tool": action["tool"], "arguments": action["arguments"], "result": result}
        )

    state["done"] = len(state["tool_calls"]) >= 2
    if state["done"]:
        state["final_answer"] = "已完成资料检索，并创建跟进工单。"
    else:
        state["final_answer"] = "已达到最大步骤数，任务未完整完成。"
    return state
