export const learnerProfiles = [
  {
    id: "career-switcher",
    label: "零基础转行",
    summary: "适合不会 API、命令行、JSON，想从 0 开始的人。",
    recommendedPathId: "zero-basics",
  },
  {
    id: "developer-ai",
    label: "开发转 AI",
    summary: "适合前端、后端、全栈开发者补齐 AI 工程能力。",
    recommendedPathId: "app-builder",
  },
  {
    id: "job-sprint",
    label: "求职冲刺",
    summary: "适合已经学过基础内容，想快速补齐岗位能力映射的人。",
    recommendedPathId: "job-sprint",
  },
];

export const learningPaths = [
  {
    id: "zero-basics",
    title: "零基础预备",
    audience: "不会 API、环境变量、命令行、JSON 的学习者",
    milestone: "跑通第一个模型调用闭环",
    summary: "先把 AI 学习最容易卡住的新手障碍清掉，再进入正式课程。",
    weekIds: ["week-1", "week-2"],
    jdKeywords: ["API", "Prompt", "LLM 基础"],
  },
  {
    id: "app-builder",
    title: "AI 应用开发主线",
    audience: "想尽快做出 AI 小项目的人",
    milestone: "做出 Prompt、RAG、Tool Calling 和 Agent 小闭环",
    summary: "围绕真实应用能力组织主线，先把能做出来的东西做出来。",
    weekIds: ["week-3", "week-4", "week-5", "week-7", "week-8"],
    jdKeywords: ["结构化输出", "RAG", "Tool Calling", "Agent"],
  },
  {
    id: "engineering-production",
    title: "工程化主线",
    audience: "想把 Demo 变成可上线系统的人",
    milestone: "掌握评测、安全、路由、记忆和平台化思维",
    summary: "把 AI 应用从能跑升级成稳定、可评估、可治理。",
    weekIds: ["week-6", "week-9", "week-10", "week-11", "week-12"],
    jdKeywords: ["Eval", "Guardrails", "Router", "Observability"],
  },
  {
    id: "job-sprint",
    title: "求职冲刺主线",
    audience: "准备面试或交付简历项目的学习者",
    milestone: "把课程项目映射成岗位能力与面试表达",
    summary: "聚焦简历项目、岗位能力矩阵和面试表达。",
    weekIds: ["week-8", "week-10", "week-11", "week-12"],
    jdKeywords: ["项目实战", "岗位对标", "面试表达"],
  },
];

export const capabilityMap = [
  {
    role: "AI 应用开发工程师",
    summary: "重在把大模型接进真实产品与工作流。",
    jdFocus: ["Prompt 工程", "结构化输出", "RAG 闭环", "Tool Calling / Agent"],
    resumeSignals: ["做出可演示 AI 应用", "能描述输入到输出链路", "能解释失败时如何排查"],
    interviewSignals: ["为什么选这个方案", "如何落地到业务流程", "如何验证结果是否可用"],
    capabilities: [
      { title: "LLM API 接入", lessonIds: ["w1l2", "w1l3"] },
      { title: "Prompt 设计", lessonIds: ["w2l1", "w2l2", "w2l3"] },
      { title: "结构化输出", lessonIds: ["w3l1", "w3l2", "w3l3"] },
      { title: "RAG 基础", lessonIds: ["w4l3", "w5l1", "w5l2", "w5l3"] },
      { title: "Tool Calling", lessonIds: ["w7l1", "w7l2", "w7l3"] },
      { title: "Agent 小闭环", lessonIds: ["w8l1", "w8l2", "w8l3"] },
    ],
  },
  {
    role: "大模型工程师",
    summary: "重在系统效果、稳定性、评测和生产治理。",
    jdFocus: ["Eval / 回归", "Guardrails", "Observability", "Deployment / Cost"],
    resumeSignals: ["能设计评测闭环", "能解释治理与上线策略", "能说明成本与延迟权衡"],
    interviewSignals: ["如何防回归", "如何做风险分级", "如何处理上线稳定性"],
    capabilities: [
      { title: "RAG 优化", lessonIds: ["w6l1", "w6l2", "w6l3"] },
      { title: "模型路由", lessonIds: ["w9l1", "w9l3", "w12l2"] },
      { title: "记忆管理", lessonIds: ["w8l2", "w9l2"] },
      { title: "Eval 与回归", lessonIds: ["w10l1", "w10l2", "w10l3"] },
      { title: "Guardrails", lessonIds: ["w11l1", "w11l2", "w11l3"] },
      { title: "成本与延迟权衡", lessonIds: ["w9l3", "w12l2"] },
    ],
  },
  {
    role: "大模型算法工程师",
    summary: "重在更深的模型理解、检索策略和系统效果分析。",
    jdFocus: ["Embedding / 检索", "Chunking", "效果分析", "评测集设计"],
    resumeSignals: ["能分析召回与生成问题", "能解释检索策略影响", "能做效果实验与对比"],
    interviewSignals: ["为什么这样切块", "如何定位效果问题", "如何设计评测维度"],
    capabilities: [
      { title: "Embedding 与语义检索", lessonIds: ["w4l1", "w4l3"] },
      { title: "检索切块策略", lessonIds: ["w4l2", "w5l1", "w6l1"] },
      { title: "上下文工程", lessonIds: ["w5l2", "w6l1", "w9l2"] },
      { title: "效果分析", lessonIds: ["w6l2", "w10l2"] },
      { title: "评测集设计", lessonIds: ["w10l1", "w10l3"] },
      { title: "推理链路理解", lessonIds: ["w1l1", "w1l2", "w8l1"] },
    ],
  },
];

export const projectJourney = [
  {
    id: "project-1",
    title: "最小调用助手",
    stage: "起步项目",
    outcome: "能独立讲清一个最小模型调用链路。",
  },
  {
    id: "project-2",
    title: "Prompt Playground",
    stage: "模板项目",
    outcome: "能把模糊任务改造成稳定 Prompt 模板。",
  },
  {
    id: "project-3",
    title: "RAG 助手",
    stage: "核心项目",
    outcome: "能搭出带引用的文档问答闭环。",
  },
  {
    id: "project-4",
    title: "Agent 工作流助手",
    stage: "进阶项目",
    outcome: "能设计计划、执行、观察、结束的 Agent 流程。",
  },
];
