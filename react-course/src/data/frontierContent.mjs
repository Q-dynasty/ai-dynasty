export const frontierTopics = [
  {
    id: "mcp",
    title: "MCP：为 AI 接上外部工具",
    level: "进阶 · 第 7 周后",
    weekId: "week-7",
    minutes: 20,
    summary: "认识 AI 应用与外部系统之间的统一连接方式。",
    explanation:
      "MCP 是连接 AI 应用与外部数据、工具的开放标准。先理解客户端、服务端与工具的职责，再从只读工具开始练习。",
    task: "为“查询课程进度”设计一个只读工具：写出名称、输入字段、返回示例和权限边界。",
    acceptance: "能说明协议连接与工具执行的区别，并指出由谁负责授权。",
    source: "MCP 官方入门",
    url: "https://modelcontextprotocol.io/docs/getting-started/intro",
    checkedAt: "2026-11-15",
  },
  {
    id: "context",
    title: "上下文工程：给模型恰当的信息",
    level: "进阶 · 第 6 周后",
    weekId: "week-6",
    minutes: 25,
    summary: "从写一句好 Prompt，走向管理资料、历史、工具与状态。",
    explanation:
      "上下文工程关注每一步给模型哪些信息。对长任务，应持续筛选有用资料，减少无关历史，并保留可追溯的关键状态。",
    task: "给知识助手设计上下文清单：任务指令、当前问题、证据片段、工具结果。标记哪些信息按需加载，哪些需要保留来源。",
    acceptance: "能解释删去某段内容的理由，并用固定问题比较删减前后的效果。",
    source: "Anthropic 工程文章",
    url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
    checkedAt: "2026-11-15",
  },
  {
    id: "tool-use",
    title: "工具调用：从生成文字到执行任务",
    level: "实践 · 第 7 周后",
    weekId: "week-7",
    minutes: 20,
    summary: "区分模型提出调用、应用执行和结果反馈三个步骤。",
    explanation:
      "客户端工具由应用执行：模型返回结构化调用请求，应用检查参数后运行工具，再反馈结果。服务端工具则由供应商执行，二者的运行边界不同。",
    task: "画出“用户问订单 → 模型请求查询 → 应用鉴权 → 工具返回 → 模型回答”的链路，在每一步标记可能的错误。",
    acceptance:
      "能指出模型请求不等于执行成功，并为超时和越权各设计一种处理结果。",
    source: "Claude 官方工具文档",
    url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
    checkedAt: "2026-11-15",
  },
  {
    id: "agents",
    title: "Agent 学习路线：概念、框架与评测",
    level: "拓展 · 第 8 周后",
    weekId: "week-8",
    minutes: 30,
    summary: "先学工具与循环，再通过项目比较框架的取舍。",
    explanation:
      "Hugging Face 的开放 Agent 课程覆盖基础、框架、应用与评测。读代码前先写清任务、工具、停止条件和评价方式，避免把框架用法等同于系统能力。",
    task: "挑一个你熟悉的多步任务，写出工具列表、状态流转、最大步数和五个验收问题，再对照官方课程选一节继续。",
    acceptance:
      "交付一页可执行的任务设计，并解释为什么需要 Agent 或普通工作流。",
    source: "Hugging Face Agents Course",
    url: "https://huggingface.co/learn/agents-course/unit0/introduction",
    checkedAt: "2026-11-15",
  },
];
