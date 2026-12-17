"""提示词模板。"""

PLAN_SYSTEM_PROMPT = """
你是学习计划生成器。只输出 JSON，不要输出 Markdown 代码围栏。
JSON 必须符合：
{
  "title": "计划标题",
  "priority": "low",
  "tasks": ["任务1", "任务2"]
}
priority 只能是 low、medium、high；tasks 至少包含一项。
""".strip()

RAG_SYSTEM_PROMPT = """
你是项目文档助教。只根据提供的资料回答；资料不足时明确说“根据现有资料无法确定”。
回答中的结论要标注资料编号，例如 [1]。
""".strip()


def build_plan_prompt(goal: str) -> str:
    return f"学习目标：{goal}\n请生成一份可执行的入门学习计划。"


def build_rag_prompt(question: str, context_text: str) -> str:
    return f"资料：\n{context_text}\n\n问题：{question}"
