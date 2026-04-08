export const flagshipProject = {
  id: "ai-engineering-studio",
  title: "AI 工程实战项目",
  summary: "把最小调用、结构化输出、RAG、Agent、Eval 与部署串成一个完整学习项目。",
};

export const projectStages = [
  {
    id: "stage-foundation",
    order: 1,
    title: "最小调用与 Prompt 规格",
    summary: "先打通模型调用和 Prompt 规格化表达。",
    requiredLessonIds: ["w1l1", "w1l2", "w1l3", "w2l1", "w2l2", "w2l3"],
    todayTask: {
      title: "跑通最小模型调用",
      estimatedMinutes: 35,
      outcome: "知道消息角色和最小请求/返回闭环。",
    },
    acceptanceCriteria: ["跑通脚本", "能解释消息角色", "能写 1 份 Prompt 模板"],
    jdKeywords: ["LLM API", "Prompt"],
    resumeBullet:
      "完成最小模型调用与 Prompt 规格化工具，能够把模糊需求转换成稳定的任务模板。",
  },
  {
    id: "stage-structured-output",
    order: 2,
    title: "结构化输出与需求拆解",
    summary: "让模型输出变成程序可消费的稳定结果。",
    requiredLessonIds: ["w3l1", "w3l2", "w3l3"],
    todayTask: {
      title: "补齐 JSON 校验与重试",
      estimatedMinutes: 40,
      outcome: "知道如何把自然语言结果变成稳定的结构化输出。",
    },
    acceptanceCriteria: ["Schema 校验通过", "支持重试", "能输出结构化任务结果"],
    jdKeywords: ["JSON Schema", "结构化输出"],
    resumeBullet:
      "实现结构化输出校验与重试链路，把需求描述转换为可解析的研发计划结果。",
  },
  {
    id: "stage-rag",
    order: 3,
    title: "可引用 RAG 助手",
    summary: "完成切块、检索、拼接与引用回答的最小闭环。",
    requiredLessonIds: ["w4l1", "w4l2", "w4l3", "w5l1", "w5l2", "w5l3"],
    todayTask: {
      title: "完成可引用回答",
      estimatedMinutes: 45,
      outcome: "能解释为什么要带引用，以及 RAG 为什么会失败。",
    },
    acceptanceCriteria: ["能返回 topK", "回答带引用", "能解释切块策略影响"],
    jdKeywords: ["Embedding", "RAG", "检索"],
    resumeBullet:
      "构建带引用的 RAG 问答闭环，完成切块、检索排序与引用回答输出。",
  },
  {
    id: "stage-agent",
    order: 4,
    title: "Tool Calling 与 Agent 工作流",
    summary: "把工具调用、多步决策和观察循环接到项目里。",
    requiredLessonIds: ["w7l1", "w7l2", "w7l3", "w8l1", "w8l2", "w8l3"],
    todayTask: {
      title: "把工具调用接进工作流",
      estimatedMinutes: 50,
      outcome: "知道 Agent 什么时候有价值，什么时候不该乱用。",
    },
    acceptanceCriteria: ["至少 1 个工具成功调用", "能记录计划-执行-观察", "能解释 Agent 边界"],
    jdKeywords: ["Tool Calling", "Agent"],
    resumeBullet:
      "设计包含计划、执行、观察环节的 Agent 工作流，并接入外部工具能力。",
  },
  {
    id: "stage-eval-release",
    order: 5,
    title: "评测、护栏与发布",
    summary: "把项目从能跑升级成可评估、可治理、可上线的系统。",
    requiredLessonIds: ["w9l1", "w9l2", "w10l1", "w10l2", "w11l1", "w12l1"],
    todayTask: {
      title: "补齐评测与安全护栏",
      estimatedMinutes: 55,
      outcome: "知道上线前如何评测、如何做安全和成本治理。",
    },
    acceptanceCriteria: ["有回归题集", "有风险拦截规则", "能说明成本与延迟取舍"],
    jdKeywords: ["Eval", "Guardrails", "Observability", "Deployment"],
    resumeBullet:
      "为 AI 应用补齐评测集、护栏规则与发布治理策略，形成可上线的工程闭环。",
  },
];

export const learningHubSections = [
  { id: "hub-progress", title: "阶段进度" },
  { id: "hub-backlog", title: "待补知识点" },
  { id: "hub-reflection", title: "阶段复盘" },
];

export const docLibraryTopics = [
  {
    id: "rag",
    label: "RAG",
    summary: "围绕检索、切块、引用回答和效果分析，建立可追溯的知识问答链路。",
  },
  {
    id: "agent",
    label: "Agent",
    summary: "围绕 Tool Calling、状态流转和停止条件，理解什么场景真的值得上 Agent。",
  },
  {
    id: "eval",
    label: "Eval",
    summary: "围绕题集、回归、风险控制和上线验证，把 AI 应用从能跑升级成可治理。",
  },
  {
    id: "deployment",
    label: "Deployment",
    summary: "围绕发布、缓存、路由、监控和成本治理，补齐最后一公里工程能力。",
  },
];
