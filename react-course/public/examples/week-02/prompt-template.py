import json
import re
import sys

FIELDS = ("角色", "目标", "约束", "格式")
MEETING_PROMPT = "\n".join((
    "角色：会议纪要整理员",
    "目标：从会议记录中提取已确认的决定和待办事项",
    "约束：按原文提取；负责人或截止日期未提及就写“待确认”；不要把讨论中的建议当成决定",
    "格式：先列决定，再按“事项｜负责人｜截止日期”输出待办",
))


def inspect_prompt(user_input: str) -> dict:
    sections = {}
    errors = []
    for number, line in enumerate(re.split(r"\r?\n", user_input), start=1):
        if not line.strip():
            continue
        match = re.fullmatch(r"\s*(角色|目标|约束|格式)\s*[:：](.*)", line)
        if not match:
            errors.append(f"第 {number} 行应以角色、目标、约束或格式开头，后跟冒号。")
            continue
        field, value = match.groups()
        if field in sections:
            errors.append(f"第 {number} 行重复填写了“{field}”。")
            continue
        sections[field] = value.strip()
    for field in FIELDS:
        if field not in sections:
            errors.append(f"缺少“{field}”，请补一行。")
        elif not sections[field]:
            errors.append(f"“{field}”为空，请填写具体内容。")
    prompt = "" if errors else "\n".join(f"{field}：{sections[field]}" for field in FIELDS)
    return {"valid": not errors, "errors": errors, "prompt": prompt}


if __name__ == "__main__":
    result = inspect_prompt(sys.stdin.read() if "--stdin" in sys.argv[1:] else MEETING_PROMPT)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    sys.exit(0 if result["valid"] else 1)
