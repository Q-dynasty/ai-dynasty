"""注入响应替身，验证发布的 Python 示例；不使用真实密钥或网络。"""
import importlib.util
import io
import json
from pathlib import Path
import socket
import unittest
import urllib.error
from unittest.mock import Mock

script = Path(__file__).resolve().parent.parent / "public/examples/week-01/hello-llm.py"
spec = importlib.util.spec_from_file_location("hello_llm", script)
lesson = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lesson)
ENV = {"OPENAI_API_KEY": "fixture-key-only", "LLM_MODEL": "fixture-model", "LLM_TIMEOUT_SECONDS": "1"}


class ApiExampleTests(unittest.TestCase):
    def response(self, data):
        response = io.BytesIO(json.dumps(data).encode())
        return Mock(open=Mock(return_value=response))

    def test_config_failures_do_not_send(self):
        for override in [{"OPENAI_API_KEY": ""}, {"OPENAI_API_KEY": "key\ninjection"}, {"LLM_MODEL": "YOUR_MODEL"}, {"OPENAI_BASE_URL": "http://example.com/v1"}, {"OPENAI_BASE_URL": "https://user:pass@example.com"}, {"OPENAI_BASE_URL": "https://example.com?key=secret"}, {"LLM_TIMEOUT_SECONDS": "0"}, {"LLM_TIMEOUT_SECONDS": "121"}, {"LLM_TIMEOUT_SECONDS": "NaN"}]:
            with self.subTest(override=override):
                opener = Mock()
                with self.assertRaises(lesson.LessonError):
                    lesson.chat(lesson.SAMPLE_MESSAGES, dict(ENV, **override), opener)
                opener.open.assert_not_called()

    def test_request_and_response(self):
        opener = self.response({"choices": [{"message": {"content": "测试回答"}}]})
        self.assertEqual(lesson.chat(lesson.SAMPLE_MESSAGES, ENV, opener), "测试回答")
        request = opener.open.call_args[0][0]
        self.assertEqual(request.full_url, "https://api.openai.com/v1/chat/completions")
        self.assertEqual(json.loads(request.data), {"model": "fixture-model", "messages": lesson.SAMPLE_MESSAGES})
        self.assertEqual(opener.open.call_args[1]["timeout"], 1)

    def test_http_errors_are_safe_and_actionable(self):
        for status in [400, 401, 403, 404, 429, 500, 302]:
            opener = Mock(open=Mock(side_effect=urllib.error.HTTPError("https://example.com", status, "sensitive detail", {}, None)))
            with self.subTest(status=status), self.assertRaisesRegex(lesson.LessonError, "HTTP " + str(status)) as error:
                lesson.chat([], ENV, opener)
            self.assertNotIn("sensitive", str(error.exception))

    def test_bad_response_shapes(self):
        for data in [None, {}, {"choices": []}, {"choices": [{"message": {"content": ""}}]}, {"choices": [{"finish_reason": "length", "message": {"content": "部分回答"}}]}, {"choices": [{"message": {"refusal": "拒绝"}}]}]:
            with self.subTest(data=data), self.assertRaises(lesson.LessonError):
                lesson.chat([], ENV, self.response(data))

    def test_invalid_json(self):
        opener = Mock(open=Mock(return_value=io.BytesIO(b"invalid sensitive body")))
        with self.assertRaisesRegex(lesson.LessonError, "不是有效 JSON"):
            lesson.chat([], ENV, opener)

    def test_network_and_timeout(self):
        for error, expected in [(socket.timeout(), "请求超时"), (urllib.error.URLError(socket.timeout()), "请求超时"), (urllib.error.URLError("sensitive detail"), "无法连接")]:
            with self.subTest(error=error), self.assertRaisesRegex(lesson.LessonError, expected):
                lesson.chat([], ENV, Mock(open=Mock(side_effect=error)))

    def test_redirect_is_not_followed(self):
        self.assertIsNone(lesson.NoRedirect().redirect_request(None, None, 302, "", {}, "https://other.example"))


if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(ApiExampleTests)
    result = unittest.TextTestRunner().run(suite)
    if not result.wasSuccessful():
        raise SystemExit(1)
    print("Python 离线检查通过：7 组测试，覆盖配置、请求、响应、HTTP 错误、超时与重定向。")
