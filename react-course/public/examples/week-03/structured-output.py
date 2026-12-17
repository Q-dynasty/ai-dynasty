"""无需密钥，不发送网络请求。用 --stdin 从标准输入读取 JSON。
python3 structured-output.py --stdin < plan.json
"""
import json
import sys


def validate_plan(data):
    errors = []
    if not isinstance(data, dict):
        return {"valid": False, "errors": [{"field": "$", "message": "顶层必须是 JSON 对象。"}]}
    required = ["title", "priority", "tasks"]
    for key in required:
        if key not in data:
            errors.append({"field": key, "message": f"缺少必填字段 {key}。"})
    for key in data:
        if key not in required:
            errors.append({"field": key, "message": "当前契约不允许额外字段，请删除或先修改契约。"})
    if "title" in data and (not isinstance(data["title"], str) or not data["title"].strip()):
        errors.append({"field": "title", "message": "title 必须是非空字符串。"})
    if "priority" in data and data["priority"] not in ["low", "medium", "high"]:
        errors.append({"field": "priority", "message": "priority 只能是 low、medium 或 high。"})
    if "tasks" in data:
        if not isinstance(data["tasks"], list) or not data["tasks"]:
            errors.append({"field": "tasks", "message": "tasks 必须是至少包含一项的数组。"})
        else:
            for index, task in enumerate(data["tasks"]):
                if not isinstance(task, str) or not task.strip():
                    errors.append({"field": f"tasks[{index}]", "message": "每项任务必须是非空字符串。"})
    return {"valid": not errors, "errors": errors}


def reject_non_json_constant(value):
    # Python 默认接受 NaN/Infinity，而标准 JSON 不接受。
    raise ValueError("非 JSON 数值")


def inspect_plan(raw):
    try:
        data = json.loads(raw, parse_constant=reject_non_json_constant)
    except (ValueError, TypeError):
        return {"valid": False, "stage": "syntax", "errors": [{"field": "$", "message": "JSON 语法错误：检查双引号、逗号和括号，不要包含 Markdown 代码围栏。"}]}
    result = validate_plan(data)
    result["stage"] = "passed" if result["valid"] else "schema"
    if result["valid"]:
        result["data"] = data
        result["reminder"] = "字段与类型检查通过。任务是否可行、内容是否真实，仍需业务验证。"
    return result


if __name__ == "__main__":
    example = '{"title":"企业知识助手","priority":"high","tasks":["接入模型","做文档切块","实现检索问答"]}'
    result = inspect_plan(sys.stdin.read() if "--stdin" in sys.argv else example)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    sys.exit(0 if result["valid"] else 1)
