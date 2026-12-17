import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.rag import RagStore, build_context

DOCS = Path(__file__).resolve().parents[1] / "data" / "docs"


class TestRag(unittest.TestCase):
    def setUp(self):
        self.store = RagStore.from_directory(DOCS)

    def test_loads_markdown_chunks(self):
        self.assertGreaterEqual(len(self.store.chunks), 3)
        for chunk in self.store.chunks:
            self.assertTrue(chunk["source"])
            self.assertTrue(chunk["text"])

    def test_retrieval_returns_relevant_chunk(self):
        results = self.store.search("RAG 切块")
        self.assertTrue(results)
        self.assertTrue(any("切块" in item["text"] for item in results))

    def test_build_context_is_numbered(self):
        results = self.store.search("护栏")
        context = build_context(results)
        self.assertIn("[1]", context)


if __name__ == "__main__":
    unittest.main()
