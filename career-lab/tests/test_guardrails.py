import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.guardrails import (
    GuardrailError,
    redact_secrets,
    require_approval,
    risk_level,
    validate_input,
)


class TestGuardrails(unittest.TestCase):
    def test_empty_input_rejected(self):
        with self.assertRaises(GuardrailError):
            validate_input("   ")

    def test_long_input_rejected(self):
        with self.assertRaises(GuardrailError):
            validate_input("a" * 501)

    def test_secret_redacted(self):
        text = "密钥是 sk-1234567890abcdefABCDEF，不要泄露"
        self.assertNotIn("sk-1234567890abcdefABCDEF", redact_secrets(text))
        self.assertIn("[REDACTED_SECRET]", redact_secrets(text))

    def test_risk_levels(self):
        self.assertEqual(risk_level("search_docs"), "low")
        self.assertEqual(risk_level("create_ticket"), "medium")
        self.assertTrue(require_approval(risk_level("delete_record")))
        self.assertFalse(require_approval(risk_level("search_docs")))


if __name__ == "__main__":
    unittest.main()
