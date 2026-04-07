import json
import os
import urllib.request

API_KEY = os.getenv("OPENAI_API_KEY", "")
BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
MODEL = os.getenv("LLM_MODEL", "YOUR_MODEL")


def chat(messages: list[dict]) -> str:
    request = urllib.request.Request(
        f"{BASE_URL}/chat/completions",
        data=json.dumps(
            {
                "model": MODEL,
                "temperature": 0.2,
                "messages": messages,
            }
        ).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {API_KEY}",
        },
        method="POST",
    )

    with urllib.request.urlopen(request) as response:
        data = json.loads(response.read().decode("utf-8"))
        return data["choices"][0]["message"]["content"]


if __name__ == "__main__":
    answer = chat(
        [
            {
                "role": "system",
                "content": "你是一名 AI 助教，要把复杂概念讲得清楚、准确、通俗。",
            },
            {
                "role": "user",
                "content": "请用 3 句话解释什么是大语言模型。",
            },
        ]
    )
    print("模型回答：\n")
    print(answer)
