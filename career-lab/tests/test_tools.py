import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.guardrails import GuardrailError
from ai_career_lab.rag import RagStore
from ai_career_lab.tools import ToolError, execute_tool

DOCS = Path(__file__).resolve().parents[1] / "data" / "docs"


class TestTools(unittest.TestCase):
    def setUp(self):
        self.rag = RagStore.from_directory(DOCS)

    def test_search_docs(self):
        result = execute_tool("search_docs", {"keyword": "切块"}, rag=self.rag)
        self.assertEqual(result["keyword"], "切块")
        self.assertTrue(result["results"])

    def test_create_ticket(self):
        tickets = []
        result = execute_tool(
            "create_ticket",
            {"title": "跟进 RAG", "detail": "补充检索 Badcase"},
            tickets=tickets,
        )
        self.assertEqual(result["id"], "TICK-001")
        self.assertEqual(len(tickets), 1)

    def test_unknown_tool(self):
        with self.assertRaises(ToolError):
            execute_tool("unknown_tool", {})

    def test_invalid_arguments(self):
        with self.assertRaises(ToolError):
            execute_tool("search_docs", {"keyword": "   "})

    def test_delete_record_blocked(self):
        with self.assertRaises(GuardrailError):
            execute_tool("delete_record", {"record_id": "R-1"}, approval=False)
        with self.assertRaises(GuardrailError):
            execute_tool("delete_record", {"record_id": "R-1"}, approval=True)


if __name__ == "__main__":
    unittest.main()
