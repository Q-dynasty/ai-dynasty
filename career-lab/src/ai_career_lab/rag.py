"""最小本地 RAG：Markdown 切块、关键词检索和上下文拼装。"""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path


def tokenize(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9_]+|[\u4e00-\u9fff]", text.lower())


def _score(query: str, chunk: str) -> int:
    query_terms = Counter(tokenize(query))
    doc_terms = Counter(tokenize(chunk))
    return sum(count * query_terms.get(term, 0) for term, count in doc_terms.items())


def retrieve(question: str, chunks: list[dict], top_k: int = 3) -> list[dict]:
    scored = [(_score(question, chunk["text"]), chunk) for chunk in chunks]
    scored = [(score, chunk) for score, chunk in scored if score > 0]
    scored.sort(key=lambda item: item[0], reverse=True)
    return [chunk for _, chunk in scored[:top_k]]


class RagStore:
    """从本地 Markdown 目录加载文档块。"""

    def __init__(self, chunks: list[dict]):
        self.chunks = chunks

    @classmethod
    def from_directory(cls, root: str | Path, max_chars: int = 400) -> "RagStore":
        root_path = Path(root)
        chunks: list[dict] = []

        if not root_path.exists():
            return cls(chunks)

        for file in sorted(root_path.rglob("*.md")):
            text = file.read_text(encoding="utf-8", errors="ignore")
            paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
            buffer = ""

            for paragraph in paragraphs:
                if buffer and len(buffer) + len(paragraph) > max_chars:
                    chunks.append({"source": str(file), "text": buffer})
                    buffer = paragraph
                else:
                    buffer = f"{buffer}\n\n{paragraph}" if buffer else paragraph

            if buffer:
                chunks.append({"source": str(file), "text": buffer})

        return cls(chunks)

    def search(self, question: str, top_k: int = 3) -> list[dict]:
        return retrieve(question, self.chunks, top_k=top_k)


def build_context(chunks: list[dict]) -> str:
    if not chunks:
        return "没有检索到相关资料。"
    return "\n\n".join(
        f"[{index}] 来源：{chunk['source']}\n{chunk['text']}"
        for index, chunk in enumerate(chunks, start=1)
    )
