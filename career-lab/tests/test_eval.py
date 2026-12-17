import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.eval import run_eval
from ai_career_lab.rag import RagStore

DOCS = Path(__file__).resolve().parents[1] / "data" / "docs"


class TestEval(unittest.TestCase):
    def test_baseline_eval_passes(self):
        result = run_eval(rag=RagStore.from_directory(DOCS))
        self.assertEqual(result["summary"]["total"], 3)
        self.assertEqual(result["summary"]["passed"], 3)
        self.assertEqual(result["summary"]["pass_rate"], "100%")
        for case in result["cases"]:
            self.assertTrue(case["passed"], case)


if __name__ == "__main__":
    unittest.main()
