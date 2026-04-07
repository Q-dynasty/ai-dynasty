class ModelGateway:
    def __init__(self):
        self.cache = {}

    def route(self, task: str) -> str:
        if "复杂" in task or "方案" in task:
            return "high_reasoning_model"
        return "fast_low_cost_model"

    def run(self, task: str) -> dict:
        if task in self.cache:
            return {"source": "cache", "result": self.cache[task]}

        model = self.route(task)
        result = f"[{model}] 处理完成：{task}"
        self.cache[task] = result
        return {"source": "live", "result": result}


if __name__ == "__main__":
    gateway = ModelGateway()
    print(gateway.run("生成复杂知识助手方案"))
    print(gateway.run("生成复杂知识助手方案"))
