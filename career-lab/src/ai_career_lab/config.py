"""配置读取与校验。默认离线练习，不读取密钥、不发送网络请求。"""

from __future__ import annotations

import dataclasses
import os
import re
import urllib.parse


class ConfigError(Exception):
    """配置不合法或缺少真实调用所需信息。"""


@dataclasses.dataclass(frozen=True)
class AppConfig:
    api_key: str
    base_url: str
    model: str
    dry_run: bool
    timeout: int


def _validate_base_url(base_url: str) -> None:
    try:
        parts = urllib.parse.urlsplit(base_url)
    except ValueError as exc:
        raise ConfigError("API 基础地址不是合法 URL。") from exc

    if parts.scheme != "https" or not parts.hostname:
        raise ConfigError("API 基础地址必须是完整 HTTPS 地址。")
    if parts.username or parts.password or parts.query or parts.fragment:
        raise ConfigError("API 基础地址不能包含账号、密码、查询参数或片段。")


def load_config(env: dict[str, str] | None = None) -> AppConfig:
    """从环境变量读取配置。

    默认 ``LLM_DRY_RUN=1``，使用离线演示模型；设置为 ``0`` 才会发起真实请求。
    """

    source = os.environ if env is None else env
    api_key = (source.get("DEEPSEEK_API_KEY") or source.get("OPENAI_API_KEY") or "").strip()
    base_url = (
        source.get("DEEPSEEK_BASE_URL")
        or source.get("OPENAI_BASE_URL")
        or "https://api.deepseek.com"
    ).strip()
    model = (source.get("LLM_MODEL") or source.get("DEEPSEEK_MODEL") or "deepseek-flash").strip()
    dry_run = source.get("LLM_DRY_RUN", "1").strip().lower() not in {"0", "false", "no"}

    timeout_raw = source.get("LLM_TIMEOUT_SECONDS", "30")
    if not re.fullmatch(r"[0-9]+", timeout_raw):
        raise ConfigError("LLM_TIMEOUT_SECONDS 必须是 1 到 120 的整数。")
    timeout = int(timeout_raw)
    if not 1 <= timeout <= 120:
        raise ConfigError("LLM_TIMEOUT_SECONDS 必须在 1 到 120 之间。")

    _validate_base_url(base_url)

    if not re.fullmatch(r"[A-Za-z0-9._-]+", model):
        raise ConfigError("模型 ID 包含非法字符。")
    if not dry_run and not api_key:
        raise ConfigError("真实调用需要 API Key；离线练习请保持 LLM_DRY_RUN=1。")

    return AppConfig(
        api_key=api_key,
        base_url=base_url.rstrip("/"),
        model=model,
        dry_run=dry_run,
        timeout=timeout,
    )
