def plan_next_step(state: dict) -> str:
    if len(state["steps"]) == 0:
        return "先检索资料"
    if len(state["steps"]) == 1:
        return "整理优化建议"
    return "输出最终结果"


def execute_step(step: str) -> str:
    if "检索" in step:
        return "找到 5 条资料"
    if "整理" in step:
        return "已形成 3 条优化建议"
    return "最终结果已输出"


def run_agent(goal: str, max_steps: int = 3) -> dict:
    state = {"goal": goal, "steps": [], "observations": [], "done": False}

    while not state["done"] and len(state["steps"]) < max_steps:
        step = plan_next_step(state)
        observation = execute_step(step)
        state["steps"].append(step)
        state["observations"].append(observation)

        if "最终结果" in step:
            state["done"] = True

    return state


if __name__ == "__main__":
    print(run_agent("生成知识库优化方案"))
