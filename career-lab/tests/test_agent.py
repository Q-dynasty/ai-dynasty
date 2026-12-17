import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.agent import run_agent
from ai_career_lab.guardrails import GuardrailError
from ai_career_lab.rag import RagStore

DOCS = Path(__file__).resolve().parents[1] / "data" / "docs"


class TestAgent(unittest.TestCase):
    def setUp(self):
        self.rag = RagStore.from_directory(DOCS)

    def test_agent_completes_loop(self):
        tickets = []
        state = run_agent("帮我查 RAG 切块资料，并创建跟进工单", rag=self.rag, tickets=tickets)
        tools = [item["tool"] for item in state["tool_calls"]]
        self.assertEqual(tools, ["search_docs", "create_ticket"])
        self.assertEqual(state["tool_calls"][0]["arguments"]["keyword"], "rag")
        self.assertTrue(state["done"])
        self.assertEqual(len(tickets), 1)
        self.assertIn("已完成", state["final_answer"])

    def test_max_steps_stops_loop(self):
        state = run_agent("帮我查 RAG 切块资料", rag=self.rag, max_steps=1)
        self.assertFalse(state["done"])
        self.assertEqual(len(state["tool_calls"]), 1)

    def test_empty_goal_blocked(self):
        with self.assertRaises(GuardrailError):
            run_agent("")


if __name__ == "__main__":
    unittest.main()
