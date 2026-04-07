def build_prompt(user_input: str) -> str:
    return "\n".join(
        [
            "你是一名资深技术导师。",
            "任务：把用户需求改写成一个适合交给大模型执行的 Prompt。",
            "约束：输出必须分为角色、目标、约束、输出格式 4 个部分。",
            f"用户原始需求：{user_input}",
        ]
    )


if __name__ == "__main__":
    raw_requirement = "帮我总结会议纪要，并提炼待办事项"
    prompt = build_prompt(raw_requirement)

    print("原始需求：")
    print(raw_requirement)
    print("\n改写后的 Prompt 模板：\n")
    print(prompt)
