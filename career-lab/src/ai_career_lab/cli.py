"""命令行入口：离线跑通 RAG、Agent、工具、护栏和评测。"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from .agent import run_agent
from .config import ConfigError, load_config
from .eval import run_eval
from .guardrails import GuardrailError
from .models import ModelError, create_model
from .prompts import (
    PLAN_SYSTEM_PROMPT,
    RAG_SYSTEM_PROMPT,
    build_plan_prompt,
    build_rag_prompt,
)
from .rag import RagStore, build_context
from .schema import inspect_plan

ROOT = Path(__file__).resolve().parents[2]
DATA_DOCS = ROOT / "data" / "docs"


def _load_store() -> RagStore:
    return RagStore.from_directory(DATA_DOCS)


def _print_json(payload: dict) -> None:
    print(json.dumps(payload, ensure_ascii=False, indent=2))


def _cmd_hello(args: argparse.Namespace) -> None:
    config = load_config()
    model = create_model(config)
    message = model.chat(
        [
            {"role": "system", "content": "你是 AI 应用开发助教。"},
            {"role": "user", "content": args.message},
        ]
    )
    _print_json(
        {
            "config": {"dry_run": config.dry_run, "model": config.model, "base_url": config.base_url},
            "answer": message["content"],
        }
    )


def _cmd_plan(_args: argparse.Namespace) -> None:
    plan_payload = {
        "title": "AI 应用开发入门计划",
        "priority": "high",
        "tasks": [
            "跑通最小模型调用和异常处理",
            "完成 Prompt 模板与 JSON 结构化输出校验",
            "实现本地 RAG 切块、检索和来源引用",
            "完成工具调用、Agent 闭环、护栏和基础评测",
        ],
    }
    result = inspect_plan(json.dumps(plan_payload, ensure_ascii=False))
    result["system_prompt"] = PLAN_SYSTEM_PROMPT
    result["user_prompt"] = build_plan_prompt("AI 应用开发入门")
    _print_json(result)


def _cmd_rag(args: argparse.Namespace) -> None:
    store = _load_store()
    chunks = store.search(args.question)
    context = build_context(chunks)
    config = load_config()
    model = create_model(config)
    answer = model.chat(
        [
            {"role": "system", "content": RAG_SYSTEM_PROMPT},
            {"role": "user", "content": build_rag_prompt(args.question, context)},
        ]
    )
    _print_json(
        {
            "question": args.question,
            "retrieved": chunks,
            "context": context,
            "answer": answer["content"],
        }
    )


def _cmd_agent(args: argparse.Namespace) -> None:
    store = _load_store()
    tickets: list[dict] = []
    state = run_agent(args.goal, rag=store, tickets=tickets, approval=args.approve)
    _print_json({"state": state, "tickets": tickets})


def _cmd_eval(_args: argparse.Namespace) -> None:
    _print_json(run_eval(rag=_load_store()))


def _cmd_demo(_args: argparse.Namespace) -> None:
    config = load_config()
    store = _load_store()
    tickets: list[dict] = []
    state = run_agent("帮我查 RAG 切块资料，并创建跟进工单", rag=store, tickets=tickets)
    evaluation = run_eval(rag=store)
    _print_json(
        {
            "dry_run": config.dry_run,
            "model": config.model,
            "agent": state,
            "tickets": tickets,
            "evaluation": evaluation,
        }
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="ai-dynasty 求职导向实战练习")
    sub = parser.add_subparsers(dest="command", required=True)

    hello = sub.add_parser("hello", help="最小模型调用")
    hello.add_argument("--message", default="介绍你自己")
    hello.set_defaults(func=_cmd_hello)

    plan = sub.add_parser("plan", help="演示结构化输出校验")
    plan.set_defaults(func=_cmd_plan)

    rag = sub.add_parser("rag", help="本地 RAG 检索")
    rag.add_argument("question")
    rag.set_defaults(func=_cmd_rag)

    agent = sub.add_parser("agent", help="运行最小 Agent 闭环")
    agent.add_argument("goal")
    agent.add_argument("--approve", action="store_true", help="批准高风险工具")
    agent.set_defaults(func=_cmd_agent)

    eval_parser = sub.add_parser("eval", help="运行离线基础评测")
    eval_parser.set_defaults(func=_cmd_eval)

    demo = sub.add_parser("demo", help="一次性演示 RAG、Agent 和评测")
    demo.set_defaults(func=_cmd_demo)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        args.func(args)
    except (ConfigError, GuardrailError, ModelError, ValueError) as exc:
        _print_json({"ok": False, "error": str(exc)})
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
