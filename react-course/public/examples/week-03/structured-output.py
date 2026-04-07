import json


def validate_plan(data: dict) -> dict:
    required_keys = ["title", "priority", "tasks"]
    for key in required_keys:
        if key not in data:
            raise ValueError(f"缺少字段: {key}")

    if data["priority"] not in ["low", "medium", "high"]:
        raise ValueError("priority 不合法")

    if not isinstance(data["tasks"], list):
        raise ValueError("tasks 必须是数组")

    return data


if __name__ == "__main__":
    fake_model_output = """
    {
      "title": "企业知识助手",
      "priority": "high",
      "tasks": ["接入模型", "做文档切块", "实现检索问答"]
    }
    """
    parsed = json.loads(fake_model_output)
    valid_plan = validate_plan(parsed)
    print("校验通过：")
    print(valid_plan)
