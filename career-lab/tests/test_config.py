import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_career_lab.config import ConfigError, load_config


class TestConfig(unittest.TestCase):
    def test_default_is_offline(self):
        config = load_config({})
        self.assertTrue(config.dry_run)
        self.assertEqual(config.model, "deepseek-flash")
        self.assertEqual(config.base_url, "https://api.deepseek.com")

    def test_live_mode_requires_api_key(self):
        with self.assertRaises(ConfigError):
            load_config({"LLM_DRY_RUN": "0"})

    def test_live_mode_accepts_key(self):
        config = load_config(
            {
                "LLM_DRY_RUN": "0",
                "DEEPSEEK_API_KEY": "sk-test-1234567890",
                "DEEPSEEK_BASE_URL": "https://api.example.com",
            }
        )
        self.assertFalse(config.dry_run)
        self.assertEqual(config.api_key, "sk-test-1234567890")

    def test_invalid_base_url(self):
        with self.assertRaises(ConfigError):
            load_config({"DEEPSEEK_BASE_URL": "http://api.example.com"})

    def test_invalid_timeout(self):
        with self.assertRaises(ConfigError):
            load_config({"LLM_TIMEOUT_SECONDS": "abc"})


if __name__ == "__main__":
    unittest.main()
