"""输入、输出和工具风险护栏。"""

from __future__ import annotations

import re


class GuardrailError(Exception):
    """输入不合法、风险等级不足或触发安全拦截。"""


RISK_LEVELS = {
    "search_docs": "low",
    "create_ticket": "medium",
    "delete_record": "high",
}

_MAX_INPUT_LENGTH = 500
_SECRET_PATTERNS = [
    re.compile(r"sk-[A-Za-z0-9_\-]{16,}"),
    re.compile(r"(?i)(?:DEEPSEEK|OPENAI)_API_KEY\s*=\s*\S+"),
]


def validate_input(text: str, max_length: int = _MAX_INPUT_LENGTH) -> str:
    """校验用户输入长度和空值。"""

    if not isinstance(text, str) or not text.strip():
        raise GuardrailError("输入不能为空。")
    if len(text.strip()) > max_length:
        raise GuardrailError(f"输入不能超过 {max_length} 个字符。")
    return text.strip()


def redact_secrets(text: str) -> str:
    """把疑似密钥替换成占位符，避免日志或工单泄露。"""

    result = text
    for pattern in _SECRET_PATTERNS:
        result = pattern.sub("[REDACTED_SECRET]", result)
    return result


def risk_level(tool_name: str) -> str:
    try:
        return RISK_LEVELS[tool_name]
    except KeyError as exc:
        raise GuardrailError(f"未知工具风险等级：{tool_name}") from exc


def require_approval(level: str) -> bool:
    """高风险工具需要人工确认；低风险和中风险在教学版本中直接执行。"""

    return level == "high"
