"""学习计划 JSON 结构校验。"""

from __future__ import annotations

import json
from typing import Any

PRIORITIES = {"low", "medium", "high"}
REQUIRED_FIELDS = {"title", "priority", "tasks"}


def _reject_non_json_constant(_: str) -> None:
    raise ValueError("JSON 中不允许 NaN 或 Infinity。")


def validate_plan(data: Any) -> dict[str, Any]:
    errors: list[dict[str, str]] = []

    if not isinstance(data, dict):
        return {"valid": False, "errors": [{"field": "$", "message": "顶层必须是 JSON 对象。"}]}

    for key in REQUIRED_FIELDS:
        if key not in data:
            errors.append({"field": key, "message": f"缺少必填字段 {key}。"})
    for key in data:
        if key not in REQUIRED_FIELDS:
            errors.append({"field": key, "message": "当前契约不允许额外字段。"})

    if isinstance(data.get("title"), str) and not data["title"].strip():
        errors.append({"field": "title", "message": "title 必须是非空字符串。"})
    elif "title" in data and not isinstance(data["title"], str):
        errors.append({"field": "title", "message": "title 必须是字符串。"})

    if "priority" in data and data["priority"] not in PRIORITIES:
        errors.append({"field": "priority", "message": "priority 只能是 low、medium 或 high。"})

    tasks = data.get("tasks")
    if not isinstance(tasks, list) or not tasks:
        errors.append({"field": "tasks", "message": "tasks 必须是至少包含一项的数组。"})
    else:
        for index, task in enumerate(tasks):
            if not isinstance(task, str) or not task.strip():
                errors.append({"field": f"tasks[{index}]", "message": "每项任务必须是非空字符串。"})

    result: dict[str, Any] = {"valid": not errors, "errors": errors}
    if not errors:
        result["data"] = data
    return result


def inspect_plan(raw: str) -> dict[str, Any]:
    """解析并校验原始 JSON 字符串。"""

    try:
        data = json.loads(raw, parse_constant=_reject_non_json_constant)
    except (ValueError, TypeError):
        return {
            "valid": False,
            "stage": "syntax",
            "errors": [{"field": "$", "message": "JSON 语法错误：检查双引号、逗号和括号。"}],
        }

    result = validate_plan(data)
    result["stage"] = "passed" if result["valid"] else "schema"
    return result
