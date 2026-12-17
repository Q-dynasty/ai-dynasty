import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.schema import inspect_plan


class TestSchema(unittest.TestCase):
    def test_valid_plan(self):
        raw = '{"title": "入门计划", "priority": "high", "tasks": ["调用模型", "完成 RAG"]}'
        result = inspect_plan(raw)
        self.assertTrue(result["valid"], result["errors"])
        self.assertEqual(result["stage"], "passed")

    def test_invalid_json(self):
        result = inspect_plan('{"title": "缺少逗号"')
        self.assertFalse(result["valid"])
        self.assertEqual(result["stage"], "syntax")

    def test_schema_error(self):
        raw = '{"title": "", "priority": "urgent", "tasks": []}'
        result = inspect_plan(raw)
        self.assertFalse(result["valid"])
        self.assertEqual(result["stage"], "schema")
        self.assertEqual(len(result["errors"]), 3)

    def test_extra_field_rejected(self):
        raw = '{"title": "计划", "priority": "low", "tasks": ["任务"], "extra": 1}'
        result = inspect_plan(raw)
        self.assertFalse(result["valid"])


if __name__ == "__main__":
    unittest.main()
