function keywordScore(text, input, keywordBoostMap = {}) {
  const normalizedText = text.toLowerCase();
  const normalizedInput = input.toLowerCase();
  let score = 0.2;

  Object.entries(keywordBoostMap).forEach(([keyword, boost]) => {
    if (normalizedInput.includes(keyword.toLowerCase()) && normalizedText.includes(keyword.toLowerCase())) {
      score += boost;
    }
  });

  return Number(Math.min(score, 0.98).toFixed(2));
}

const semanticDocs = [
  { id: "doc-1", text: "退款申请需要提供订单号和付款截图。" },
  { id: "doc-2", text: "发票申请通常在付款成功后提交。" },
  { id: "doc-3", text: "取消订单后，退款会在 3 到 7 个工作日内到账。" },
];

const baseDemoRegistry = {
  "week-1": {
    title: "最小模型调用 Demo",
    description: "输入一句问题，体验最小模型调用链路会返回什么结构。",
    inputLabel: "输入问题",
    defaultInput: "请用 3 句话解释什么是大语言模型",
    placeholder: "例如：请解释 RAG 是什么",
    exampleFiles: {
      js: "/examples/week-01/hello-llm.mjs",
      py: "/examples/week-01/hello-llm.py",
    },
    run({ input }) {
      return {
        request: {
          system: "你是一名 AI 助教，要把复杂概念讲得清楚、准确、通俗。",
          user: input,
        },
        mockResponse:
          "大语言模型可以理解和生成自然语言。你可以把它看成一个见多识广、擅长表达的实习生。它很强，但回答仍然需要验证。",
      };
    },
  },
  "week-2": {
    title: "Prompt 模板改写 Demo",
    description: "把一句模糊需求改写成可执行 Prompt。",
    inputLabel: "原始需求",
    defaultInput: "帮我总结会议纪要，并提炼待办事项",
    placeholder: "例如：帮我写周报",
    exampleFiles: {
      js: "/examples/week-02/prompt-template.mjs",
      py: "/examples/week-02/prompt-template.py",
    },
    run({ input }) {
      return [
        "角色：你是一名资深技术导师。",
        "目标：把用户需求改写成一个适合交给大模型执行的 Prompt。",
        "约束：输出必须分为角色、目标、约束、输出格式 4 个部分。",
        `用户原始需求：${input}`,
      ].join("\n");
    },
  },
  "week-3": {
    title: "结构化输出校验 Demo",
    description: "体验模型输出 JSON 后如何校验字段与类型。",
    inputLabel: "项目主题",
    defaultInput: "企业知识助手",
    placeholder: "例如：研发 Copilot",
    exampleFiles: {
      js: "/examples/week-03/structured-output.mjs",
      py: "/examples/week-03/structured-output.py",
    },
    run({ input }) {
      return {
        title: input,
        priority: "high",
        tasks: ["接入模型", "做文档切块", "实现检索问答"],
        validation: "通过：title/priority/tasks 均合法",
      };
    },
  },
  "week-4": {
    title: "语义检索 Demo",
    description: "输入问题，查看 topK 召回结果与相似度排序。",
    inputLabel: "检索问题",
    defaultInput: "退款多久到账",
    placeholder: "例如：如何开发票",
    exampleFiles: {
      js: "/examples/week-04/semantic-search.mjs",
      py: "/examples/week-04/semantic-search.py",
    },
    run({ input }) {
      return semanticDocs
        .map((item) => ({
          ...item,
          score: keywordScore(item.text, input, {
            退款: 0.55,
            到账: 0.3,
            发票: 0.65,
            订单: 0.25,
          }),
        }))
        .sort((left, right) => right.score - left.score)
        .slice(0, 2);
    },
  },
  "week-5": {
    title: "RAG 提示拼装 Demo",
    description: "输入问题后，查看检索片段和最终给模型的提示词。",
    inputLabel: "用户问题",
    defaultInput: "为什么 RAG 要附带引用？",
    placeholder: "例如：RAG 为什么能降低幻觉",
    exampleFiles: {
      js: "/examples/week-05/rag-basic.mjs",
      py: "/examples/week-05/rag-basic.py",
    },
    run({ input }) {
      const contexts = [
        "RAG 的第一步是切块。",
        "每个块都应该带来源信息。",
        "回答时最好附带引用，避免用户不知依据来自哪里。",
      ].slice(0, 2);

      return {
        retrievedContexts: contexts,
        finalPrompt: [
          "请严格基于以下资料回答，不确定就明确说不知道。",
          ...contexts.map((item, index) => `资料${index + 1}: ${item}`),
          `问题: ${input}`,
        ].join("\n\n"),
      };
    },
  },
  "week-6": {
    title: "RAG 优化 Demo",
    description: "查看查询改写和重排序如何提升 RAG 效果。",
    inputLabel: "原始问题",
    defaultInput: "那个检索不到怎么办？",
    placeholder: "例如：这个问题搜不到资料怎么办",
    exampleFiles: {
      js: "/examples/week-06/rag-optimization.mjs",
      py: "/examples/week-06/rag-optimization.py",
    },
    run({ input }) {
      const rewritten = input.includes("那个")
        ? "RAG 中检索不到资料时如何改写查询"
        : input;

      return {
        originalQuestion: input,
        rewrittenQuestion: rewritten,
        rerankedResults: [
          { id: "doc-2", score: 0.91, text: "重排序让更相关片段排到前面。" },
          { id: "doc-1", score: 0.72, text: "查询改写能提升召回覆盖率。" },
        ],
      };
    },
  },
  "week-7": {
    title: "工具调用 Demo",
    description: "输入任务后，查看模型会选择哪个工具以及执行结果。",
    inputLabel: "任务描述",
    defaultInput: "帮我查资料并建工单",
    placeholder: "例如：帮我查询 RAG 切块策略",
    exampleFiles: {
      js: "/examples/week-07/tool-calling.mjs",
      py: "/examples/week-07/tool-calling.py",
    },
    run({ input }) {
      const plan = input.includes("工单")
        ? { tool: "createTicket", input: "RAG 优化方案跟进" }
        : { tool: "searchDocs", input: "RAG 切块策略" };

      return {
        plan,
        result:
          plan.tool === "createTicket"
            ? `已创建工单：${plan.input}`
            : `找到与“${plan.input}”相关的 2 篇内部文档`,
      };
    },
  },
  "week-8": {
    title: "Agent 循环 Demo",
    description: "查看多步 Agent 如何计划、执行、观察并结束。",
    inputLabel: "Agent 目标",
    defaultInput: "生成知识库优化方案",
    placeholder: "例如：生成客服知识库升级计划",
    exampleFiles: {
      js: "/examples/week-08/agent-loop.mjs",
      py: "/examples/week-08/agent-loop.py",
    },
    run({ input }) {
      return {
        goal: input,
        steps: ["先检索资料", "整理优化建议", "输出最终结果"],
        observations: ["找到 5 条资料", "已形成 3 条优化建议", "最终结果已输出"],
        done: true,
      };
    },
  },
  "week-9": {
    title: "模型路由与记忆 Demo",
    description: "体验任务复杂度如何影响路由决策，并查看摘要记忆。",
    inputLabel: "任务描述",
    defaultInput: "请基于前面的讨论生成一个完整的知识助手优化方案",
    placeholder: "例如：帮我写一个简单摘要",
    exampleFiles: {
      js: "/examples/week-09/router-memory.mjs",
      py: "/examples/week-09/router-memory.py",
    },
    run({ input }) {
      const model = input.length > 25 || input.includes("方案")
        ? "high_reasoning_model"
        : "fast_low_cost_model";

      return {
        selectedModel: model,
        memorySummary: "讨论了引用；讨论了工具调用；讨论了评测",
        reason: model === "high_reasoning_model" ? "任务复杂度较高" : "任务简单且可快速完成",
      };
    },
  },
  "week-10": {
    title: "评测回归 Demo",
    description: "查看固定题集如何产生通过/失败结果。",
    inputLabel: "版本名",
    defaultInput: "rag-v2",
    placeholder: "例如：prompt-v3",
    exampleFiles: {
      js: "/examples/week-10/eval-runner.mjs",
      py: "/examples/week-10/eval-runner.py",
    },
    run({ input }) {
      return {
        version: input,
        results: [
          {
            question: "RAG 为什么需要切块？",
            expectedKeyword: "切块",
            answer: "因为文档需要切块后再做检索。",
            passed: true,
          },
          {
            question: "为什么结构化输出重要？",
            expectedKeyword: "JSON",
            answer: "因为结构化输出便于程序解析 JSON。",
            passed: true,
          },
        ],
      };
    },
  },
  "week-11": {
    title: "安全护栏 Demo",
    description: "输入动作后，查看系统是否会触发审批和拦截。",
    inputLabel: "动作描述",
    defaultInput: "deleteRecord user-123",
    placeholder: "例如：searchDocs RAG 评测",
    exampleFiles: {
      js: "/examples/week-11/guardrails.mjs",
      py: "/examples/week-11/guardrails.py",
    },
    run({ input }) {
      const [toolName = "searchDocs", ...rest] = input.split(" ");
      const payload = rest.join(" ");
      const riskLevel = toolName === "deleteRecord" ? "high" : toolName === "createTicket" ? "medium" : "low";

      return {
        toolName,
        riskLevel,
        result:
          riskLevel === "high"
            ? `拦截：${toolName} 需要人工审批，输入为 ${payload || "未提供"}`
            : `执行成功：${toolName}(${payload || "未提供"})`,
      };
    },
  },
  "week-12": {
    title: "平台网关 Demo",
    description: "输入任务后，体验模型路由和缓存命中效果。",
    inputLabel: "平台任务",
    defaultInput: "生成复杂知识助手方案",
    placeholder: "例如：生成 FAQ 摘要",
    exampleFiles: {
      js: "/examples/week-12/gateway-platform.mjs",
      py: "/examples/week-12/gateway-platform.py",
    },
    run({ input, previousRuns }) {
      const previous = previousRuns.find((item) => item.input === input);
      const model = input.includes("复杂") || input.includes("方案")
        ? "high_reasoning_model"
        : "fast_low_cost_model";

      return {
        source: previous ? "cache" : "live",
        model,
        result: `[${model}] 处理完成：${input}`,
      };
    },
  },
};

const demoMetadata = {
  "week-1": {
    estimatedMinutes: 25,
    prerequisites: ["会打开终端", "知道如何配置 OPENAI_API_KEY", "能看懂最小请求和响应结构"],
    doneCriteria: ["能跑通第一次模型调用", "能改一个问题重跑", "能解释请求里 system 和 user 的作用"],
    commonErrors: ["没有配置 OPENAI_API_KEY", "只改模型名，不改请求结构", "看到了输出，但不知道返回结构里每个字段的含义"],
  },
  "week-2": {
    estimatedMinutes: 25,
    prerequisites: ["理解角色、目标、约束、格式四要素", "知道坏 Prompt 为什么会飘"],
    doneCriteria: ["能把一句模糊需求改写成结构化 Prompt", "能比较原始需求和改写结果的差别"],
    commonErrors: ["把 Prompt 写成一句口语话", "没有明确输出格式", "示例太少导致输出不稳定"],
  },
  "week-3": {
    estimatedMinutes: 30,
    prerequisites: ["知道 JSON 是程序友好格式", "理解字段和类型约束"],
    doneCriteria: ["能看懂输出结构", "能指出哪个字段负责校验", "能解释为什么结构化输出适合接系统"],
    commonErrors: ["只看文本结果，不检查字段类型", "字段名不稳定导致后续流程接不上"],
  },
  "week-4": {
    estimatedMinutes: 30,
    prerequisites: ["理解语义检索不是关键词检索", "知道 topK 是什么"],
    doneCriteria: ["能看懂排序结果", "能解释为什么高分内容排在前面", "能比较不同问题的召回差异"],
    commonErrors: ["把相似度当成绝对正确率", "只看第一条结果，不分析 topK 结构"],
  },
  "week-5": {
    estimatedMinutes: 35,
    prerequisites: ["理解检索和生成是两段链路", "知道引用为什么重要"],
    doneCriteria: ["能读懂最终拼装的 Prompt", "能解释引用信息如何进入回答链路"],
    commonErrors: ["只关注答案，不关注上下文来源", "不给模型明确的拒答规则"],
  },
  "week-6": {
    estimatedMinutes: 35,
    prerequisites: ["已理解基础 RAG", "知道查询改写和重排序的价值"],
    doneCriteria: ["能比较改写前后查询", "能解释 rerank 为什么改变结果顺序"],
    commonErrors: ["一上来就换更大模型", "没有先定位问题在召回还是生成"],
  },
  "week-7": {
    estimatedMinutes: 30,
    prerequisites: ["理解工具调用流程", "知道工具参数必须结构化"],
    doneCriteria: ["能看懂模型选了哪个工具", "能解释为什么是这个工具被调用"],
    commonErrors: ["工具定义太模糊", "没有区分高危和低危动作"],
  },
  "week-8": {
    estimatedMinutes: 35,
    prerequisites: ["理解 Agent 是多步循环", "知道状态和终止条件的重要性"],
    doneCriteria: ["能看懂每一步状态变化", "能说明 Agent 何时该停"],
    commonErrors: ["把普通流程硬做成 Agent", "没有明确停止条件导致循环失控"],
  },
  "week-9": {
    estimatedMinutes: 30,
    prerequisites: ["理解不同模型有不同成本和能力", "知道上下文过长会带来代价"],
    doneCriteria: ["能解释为什么选这个模型", "能说明摘要记忆的价值"],
    commonErrors: ["所有请求都走最强模型", "把全部历史原样塞回上下文"],
  },
  "week-10": {
    estimatedMinutes: 30,
    prerequisites: ["理解评测要依赖固定题集", "知道回归的目标是防止变更退化"],
    doneCriteria: ["能读懂通过/失败结果", "能说出为什么 AI 系统需要持续回归"],
    commonErrors: ["只凭感觉说效果变好了", "题集不固定导致前后结果无法比较"],
  },
  "week-11": {
    estimatedMinutes: 30,
    prerequisites: ["理解高危操作需要审批", "知道护栏不只是内容过滤"],
    doneCriteria: ["能看懂风险等级判断", "能解释为什么某些动作需要拦截"],
    commonErrors: ["把安全等同于敏感词过滤", "没有给高危工具加审批与审计"],
  },
  "week-12": {
    estimatedMinutes: 35,
    prerequisites: ["理解模型路由和缓存的价值", "知道上线后成本和延迟是核心问题"],
    doneCriteria: ["能区分 cache 和 live 命中", "能解释为什么不同任务走不同模型"],
    commonErrors: ["所有请求都实时调用", "没有缓存或降级策略导致成本和稳定性失控"],
  },
};

const formalLabOverrides = {
  "week-1": {
    expectedOutput: "返回最小调用请求结构、模型回答，以及你能解释 system / user 角色的差异。",
    troubleshootingSteps: [
      "先确认环境变量和依赖是否准备好。",
      "再检查请求体里是否同时包含 system 和 user 消息。",
      "最后对照返回结果，确认自己能说清每个字段的意义。",
    ],
    evidencePrompt: "截图保留请求参数、返回结果，并补 2 句说明你如何理解这次最小调用闭环。",
    stretchChallenge: "把默认问题改成你自己的业务问题，再比较回答风格和长度变化。",
  },
  "week-5": {
    expectedOutput: "返回检索片段、最终 Prompt 和带引用回答。",
    troubleshootingSteps: [
      "先确认检索片段是否命中问题主题。",
      "再确认最终 Prompt 是否包含引用说明和拒答约束。",
      "最后检查回答里是否真的引用了资料来源。",
    ],
    evidencePrompt: "截图展示检索结果、最终 Prompt 和回答结果，并说明引用为什么重要。",
    stretchChallenge: "把 topK 从 2 改成 4，比对回答质量和噪声变化。",
  },
  "week-8": {
    expectedOutput: "展示 Agent 的计划、执行、观察和结束状态。",
    troubleshootingSteps: [
      "先检查目标是否足够明确，不要一上来就给模糊任务。",
      "再检查状态流转是否有停止条件。",
      "最后确认每一步观察信息是否足够支撑下一步决策。",
    ],
    evidencePrompt: "截图保留 Agent 多步状态变化，并说明它为什么在该时刻结束。",
    stretchChallenge: "给 Agent 增加一个失败分支，观察它如何回退或停止。",
  },
  "week-10": {
    expectedOutput: "输出固定题集的通过/失败结果，并能指出哪一题需要回归修复。",
    troubleshootingSteps: [
      "先确认题集没有被临时改动。",
      "再检查期望关键词和实际回答是否对齐。",
      "最后判断失败是模型问题、Prompt 问题，还是评测题设计问题。",
    ],
    evidencePrompt: "截图展示评测结果，并写出 1 条你会优先修复的失败项。",
    stretchChallenge: "给现有题集新增一题，验证新版本是否会在该场景退化。",
  },
};

function buildFormalLabMetadata(weekId, demo, metadata) {
  const override = formalLabOverrides[weekId] || {};

  return {
    expectedOutput:
      override.expectedOutput || `你应该能看到「${demo.title}」的关键输出，并能解释它为什么证明这一步已经跑通。`,
    troubleshootingSteps: override.troubleshootingSteps || [
      `先对照实验主题「${demo.title}」，确认输入没有偏离本周目标。`,
      `再检查输出是否满足完成标准中的关键项：${metadata.doneCriteria?.[0] || "完成核心结果"}`,
      `如果结果不对，回到常见报错逐条排查，不要一次改很多地方。`,
    ],
    evidencePrompt:
      override.evidencePrompt || `请保留输入、输出和你的解释截图，作为完成这次实验的证据。`,
    stretchChallenge:
      override.stretchChallenge || "把默认输入改成你自己的业务问题，再观察输出结果有什么变化。",
  };
}

export const demoRegistry = Object.fromEntries(
  Object.entries(baseDemoRegistry).map(([weekId, demo]) => [
    weekId,
    {
      ...demo,
      ...demoMetadata[weekId],
      ...buildFormalLabMetadata(weekId, demo, demoMetadata[weekId]),
    },
  ]),
);
