const metrics = [
  {
    label: "教学主线",
    value: "4 大阶段",
    description: "从新手启蒙一路走到评测、部署、成本治理与平台化。",
  },
  {
    label: "学习周期",
    value: "12 周",
    description: "适合作为团队训练营，也适合开发者用业余时间系统补课。",
  },
  {
    label: "课程粒度",
    value: "36 课时",
    description: "每周 3 课，按认知、深挖、实战的节奏循序渐进。",
  },
  {
    label: "理解方式",
    value: "通俗 + 工程",
    description: "既讲生活化比喻，也讲真实系统里为什么要这样设计。",
  },
];

const frontierModels = [
  {
    title: "OpenAI GPT-5.4 / 5.3-Codex 路线",
    summary: "偏强推理、强编程、强 Agent 协作，适合复杂知识工作流。",
    fit: "企业 Copilot、代码助手、文档/表格/演示文稿协同",
    tags: ["推理", "编程", "Agent", "复杂任务"],
    note: "如果你要做“像资深同事一样拆任务”的系统，这条路线很值得重点学。",
  },
  {
    title: "Anthropic Claude 4.x 路线",
    summary: "在 agentic coding、长流程执行、代码理解上表现突出。",
    fit: "代码审查、重构、长上下文阅读、研发效率工具",
    tags: ["Agentic Coding", "长上下文", "研究分析"],
    note: "很适合教学里演示“模型不只是答题，而是参与干活”。",
  },
  {
    title: "Google Gemini 2.5 家族",
    summary: "强调混合推理、工具连接、多模态与超长上下文。",
    fit: "搜索增强、图文理解、代码执行、长文档工作台",
    tags: ["1M Context", "多模态", "工具连接", "速度/成本"],
    note: "如果你的业务天然依赖搜索、多模态输入或超长上下文，这类能力特别重要。",
  },
  {
    title: "DeepSeek V3.2 路线",
    summary: "兼顾推理、工具调用与成本效率，适合做高性价比生产方案。",
    fit: "企业内部助手、批量任务、成本敏感型产品",
    tags: ["高性价比", "Reasoning", "Tool Use", "Open Weight"],
    note: "很适合教学时对比“效果、速度、成本”三者之间的平衡。",
  },
  {
    title: "Qwen3 开源路线",
    summary: "开放权重、支持 Thinking / Non-Thinking 双模式，利于私有化与二次开发。",
    fit: "本地部署、行业微调、私有知识系统、边缘场景",
    tags: ["开源", "MoE", "私有化", "可定制"],
    note: "如果你要把模型放进自家机房或做领域化改造，必须把这类模型学明白。",
  },
  {
    title: "你真正该整合的不是型号，而是能力层",
    summary: "大多数工程系统最终会形成“高性能闭源 + 高性价比 + 开源可控”的混合模型栈。",
    fit: "模型路由、A/B 测试、容灾、成本治理",
    tags: ["Model Router", "Fallback", "治理", "平台化"],
    note: "成熟团队不会把命运压在一个模型上，而是做模型平台层。",
  },
];

const roadmap = [
  {
    id: "stage1",
    label: "阶段一｜第 1-2 周",
    title: "新手启蒙：概念与最小闭环",
    goal: "理解大模型本质、核心参数和 Prompt 基础，并跑通第一个可用脚本。",
    deliverables: [
      "理解 token、上下文、temperature、消息角色",
      "写出第一个最小模型调用脚本",
      "建立自己的 Prompt 模板意识",
    ],
    focus: "先从能调用、能解释、能复现开始，不急着追复杂玩法。",
    risks: "不要一上来就做 Agent，先把最小闭环跑稳。",
  },
  {
    id: "stage2",
    label: "阶段二｜第 3-5 周",
    title: "入门打底：可控输出与 RAG",
    goal: "让模型输出变得可验证、让系统能查资料再回答。",
    deliverables: [
      "做一个带 schema 校验的结构化输出模块",
      "实现最小语义搜索工具",
      "完成一个带引用的文档问答助手",
    ],
    focus: "从“会聊天”进化到“能产出业务可用结果”。",
    risks: "不要把 RAG 简化成“把文档塞给模型”。",
  },
  {
    id: "stage3",
    label: "阶段三｜第 6-8 周",
    title: "工程上手：上下文工程、工具与 Agent",
    goal: "学会上下文优化、工具调用与多步任务执行，让模型真正进入工作流。",
    deliverables: [
      "完成一次 RAG 2.0 优化实验",
      "做一个双工具业务助手",
      "写出一个最小可控 Agent",
    ],
    focus: "任何自动化能力都必须有状态、边界和观测。",
    risks: "不要为了高级而高级，简单任务优先用固定工作流。",
  },
  {
    id: "stage4",
    label: "阶段四｜第 9-12 周",
    title: "精通落地：评测、安全、部署与治理",
    goal: "掌握评测、Guardrails、记忆、模型路由与上线清单，把 Demo 推进到可交付原型。",
    deliverables: [
      "做出一个最小回归评测流程",
      "给 Agent 增加审批和护栏",
      "完成一个带成本治理思维的毕业作品",
    ],
    focus: "真正成熟的能力不只会做功能，还要会做质量、做风控、做经营。",
    risks: "不要只盯模型效果，忽视安全、日志、费用和降级策略。",
  },
];

const concepts = [
  {
    id: "token",
    title: "Token",
    analogy: "像把一整段话拆成一块一块的乐高积木。",
    core: "模型不是直接理解整句话，而是先把文本切成更小的单元，再逐块处理。",
    engineering: "Token 决定上下文长度、费用和延迟。Prompt 太长，成本和速度都会受影响。",
    pitfall: "很多人以为 1 个汉字 = 1 个 token，实际并不稳定。",
  },
  {
    id: "embedding",
    title: "Embedding",
    analogy: "像给每段文本在地图上分配一个坐标，意思相近的内容会靠得更近。",
    core: "Embedding 把文本映射成向量，便于做相似度检索、聚类和召回。",
    engineering: "RAG、推荐、语义搜索几乎都离不开它。",
    pitfall: "Embedding 不是最终答案，它只是帮你更快找到可能相关的资料。",
  },
  {
    id: "attention",
    title: "Attention",
    analogy: "像你开会时，决定当前这句话最该参考谁刚才讲过的内容。",
    core: "生成每个 token 时，模型会动态决定关注上下文中的哪些位置。",
    engineering: "这就是为什么模型能把远处的信息重新拉回来使用。",
    pitfall: "Attention 很强，但并不代表模型一定真的“理解”了业务。",
  },
  {
    id: "transformer",
    title: "Transformer",
    analogy: "像一栋多层办公楼，每层都在重新整理和提炼信息。",
    core: "Transformer 用多层 attention + 前馈网络不断加工表示，最后再生成答案。",
    engineering: "今天主流大模型大都建立在这个骨架之上。",
    pitfall: "别把 Transformer 神化成“会思考的大脑”，它本质是高维统计模式系统。",
  },
  {
    id: "moe",
    title: "MoE",
    analogy: "像医院分诊，不是所有专家都同时上，而是把病人送到最合适的科室。",
    core: "Mixture of Experts 让模型每次只激活部分专家网络，提升规模与效率平衡。",
    engineering: "很多前沿模型会用它来降低推理成本、提高容量。",
    pitfall: "参数总量很大，不代表每次推理都把全部参数都用上。",
  },
  {
    id: "rag",
    title: "RAG",
    analogy: "像考试时允许先翻参考书，再组织答案。",
    core: "先检索相关资料，再把资料和问题一起给模型，减少纯记忆作答。",
    engineering: "企业知识库、客服、文档助手、研究助理都常用。",
    pitfall: "RAG 的瓶颈常常不在模型，而在检索、切块和引用策略。",
  },
  {
    id: "tool",
    title: "Tool Calling",
    analogy: "像一个聪明助理知道自己不会查天气，于是去调用天气系统。",
    core: "模型通过约定好的工具协议触发搜索、数据库、脚本或业务系统。",
    engineering: "这是把 LLM 接进真实世界的关键接口层。",
    pitfall: "给工具却不给权限边界，相当于给了一个会说话的脚本管理员权限。",
  },
  {
    id: "agent",
    title: "Agent",
    analogy: "像一个实习生：会列计划、执行步骤、遇到问题会回来汇报。",
    core: "Agent 通常包含目标、记忆、工具、循环执行和反馈修正。",
    engineering: "适合多步骤任务，不适合所有任务都硬套 Agent。",
    pitfall: "一个两步就能做完的任务，强上 Agent 往往只会增加成本与不确定性。",
  },
  {
    id: "alignment",
    title: "对齐与偏好优化",
    analogy: "像给模型做岗前培训，让它更符合你团队的说话方式和工作标准。",
    core: "通过偏好数据、反馈学习、规则约束，让模型更像你希望的助手。",
    engineering: "对企业来说，对齐常比单纯追求 benchmark 更重要。",
    pitfall: "不是所有问题都要微调，很多时候先把 Prompt、RAG 和流程设计好更划算。",
  },
  {
    id: "eval",
    title: "Evaluation",
    analogy: "像给 AI 制定考试卷，而不是听它说得像不像。",
    core: "用固定数据集和评分标准持续比较不同 Prompt、模型和流程版本。",
    engineering: "没有评测，就没法做回归、没法做优化，也没法安心上线。",
    pitfall: "只看单次 Demo 很容易被“惊艳样本”误导。",
  },
];

const architecture = [
  {
    id: "intent",
    title: "用户意图层",
    summary: "把用户的话翻译成一个清晰任务。",
    detail: "真实系统里第一步不是立刻调用模型，而是先识别这是问答、写作、分析、检索还是执行型任务。",
  },
  {
    id: "policy",
    title: "Prompt / Policy 层",
    summary: "明确角色、边界、输出格式和完成标准。",
    detail: "这层决定模型是像随便聊天，还是像遵循 SOP 的专业执行者。",
  },
  {
    id: "retrieve",
    title: "检索层",
    summary: "从知识库、网页、数据库拿到当前任务最需要的上下文。",
    detail: "没有检索，大模型就容易靠旧知识和概率猜测；有检索，回答才更贴近业务真实数据。",
  },
  {
    id: "tool",
    title: "工具层",
    summary: "让模型能调用搜索、SQL、邮件、工单、代码执行等外部能力。",
    detail: "一旦模型具备工具，它就从“能建议”变成“能做事”。",
  },
  {
    id: "reason",
    title: "模型推理层",
    summary: "综合问题、资料和工具结果，形成下一步动作或最终答案。",
    detail: "这层是大模型的核心，但它不是孤立存在的，效果会被上下游设计强烈影响。",
  },
  {
    id: "format",
    title: "结构化输出层",
    summary: "把结果约束成 JSON、表单、命令或业务对象。",
    detail: "如果后面还有程序继续接力，结构化输出几乎是必选项。",
  },
  {
    id: "guardrail",
    title: "Guardrail 层",
    summary: "检查风险、权限、敏感内容和高危动作。",
    detail: "尤其是删除、转账、发邮件、改配置这类动作，必须有人类审批或细粒度权限。",
  },
  {
    id: "observe",
    title: "观测与反馈层",
    summary: "记录提示词、上下文、耗时、费用、工具轨迹和成功率。",
    detail: "没有这层，你就无法定位故障、对比版本、做回归评测，也无法真正迭代产品。",
  },
];

const labs = [
  {
    id: "gateway",
    title: "统一模型网关接入",
    summary: "先抽象 provider、baseURL、model，后续才能灵活切换闭源和开源模型。",
    bullets: [
      "把厂商差异压进网关层，而不是散落在业务代码里。",
      "统一超时、重试、日志、费用统计与错误处理。",
      "这一步是以后做模型路由与 A/B 测试的前提。",
    ],
    snippets: {
      ts: String.raw`import OpenAI from "openai";

type ProviderName = "openai" | "deepseek" | "self_hosted";

const providerConfig: Record<ProviderName, { baseURL: string; apiKey: string }> = {
  openai: {
    baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
    apiKey: process.env.OPENAI_API_KEY || "",
  },
  deepseek: {
    baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
    apiKey: process.env.DEEPSEEK_API_KEY || "",
  },
  self_hosted: {
    baseURL: process.env.SELF_HOSTED_BASE_URL || "http://localhost:8000/v1",
    apiKey: process.env.SELF_HOSTED_API_KEY || "local-dev-key",
  },
};

function createClient(provider: ProviderName) {
  const config = providerConfig[provider];

  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });
}

async function askModel(userInput: string) {
  const provider = (process.env.LLM_PROVIDER as ProviderName) || "openai";
  const client = createClient(provider);

  const response = await client.chat.completions.create({
    model: process.env.LLM_MODEL || "YOUR_FRONTIER_MODEL",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: "你是一名企业 AI 助手，要优先输出准确、结构化、可执行的结果。",
      },
      {
        role: "user",
        content: userInput,
      },
    ],
  });

  return response.choices[0]?.message?.content ?? "";
}

askModel("帮我把这段需求整理成研发任务拆解。").then(console.log);`,
      py: String.raw`import os
from openai import OpenAI

PROVIDER_CONFIG = {
    "openai": {
        "base_url": os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
        "api_key": os.getenv("OPENAI_API_KEY", ""),
    },
    "deepseek": {
        "base_url": os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
        "api_key": os.getenv("DEEPSEEK_API_KEY", ""),
    },
    "self_hosted": {
        "base_url": os.getenv("SELF_HOSTED_BASE_URL", "http://localhost:8000/v1"),
        "api_key": os.getenv("SELF_HOSTED_API_KEY", "local-dev-key"),
    },
}

def create_client(provider_name: str) -> OpenAI:
    config = PROVIDER_CONFIG[provider_name]
    return OpenAI(api_key=config["api_key"], base_url=config["base_url"])

def ask_model(user_input: str) -> str:
    provider_name = os.getenv("LLM_PROVIDER", "openai")
    client = create_client(provider_name)

    response = client.chat.completions.create(
        model=os.getenv("LLM_MODEL", "YOUR_FRONTIER_MODEL"),
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": "你是一名企业 AI 助手，要优先输出准确、结构化、可执行的结果。",
            },
            {
                "role": "user",
                "content": user_input,
            },
        ],
    )

    return response.choices[0].message.content or ""

print(ask_model("帮我把这段需求整理成研发任务拆解。"))`,
    },
  },
  {
    id: "json",
    title: "结构化输出",
    summary: "当模型输出要给程序继续消费时，先追求可验证，再追求文采。",
    bullets: [
      "先定义 schema，再要求模型按 schema 输出。",
      "解析失败时要自动重试或降级，而不是直接把坏 JSON 传下游。",
      "这类能力特别适合工单生成、风控标注、报告提纲、流程编排。",
    ],
    snippets: {
      ts: String.raw`import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

function validatePlan(data: unknown) {
  if (!data || typeof data !== "object") {
    throw new Error("结果不是对象");
  }

  const plan = data as {
    title?: string;
    priority?: "low" | "medium" | "high";
    tasks?: string[];
  };

  if (!plan.title || !plan.priority || !Array.isArray(plan.tasks)) {
    throw new Error("结果不符合预期 schema");
  }

  return plan;
}

async function createProjectPlan(requirement: string) {
  const response = await client.chat.completions.create({
    model: process.env.LLM_MODEL || "YOUR_FRONTIER_MODEL",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: [
          "你要输出严格 JSON。",
          "字段包含 title、priority、tasks。",
          "priority 只能是 low、medium、high。",
          "tasks 必须是字符串数组。",
        ].join(" "),
      },
      {
        role: "user",
        content: requirement,
      },
    ],
    response_format: { type: "json_object" },
  });

  const text = response.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(text);
  return validatePlan(parsed);
}

createProjectPlan("做一个支持 RAG 和工单工具调用的企业知识助手")
  .then(console.log)
  .catch(console.error);`,
      py: String.raw`import json
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1"),
)

def validate_plan(data: dict) -> dict:
    if "title" not in data:
        raise ValueError("缺少 title")
    if data.get("priority") not in ["low", "medium", "high"]:
        raise ValueError("priority 不合法")
    if not isinstance(data.get("tasks"), list):
        raise ValueError("tasks 必须是数组")
    return data

def create_project_plan(requirement: str) -> dict:
    response = client.chat.completions.create(
        model=os.getenv("LLM_MODEL", "YOUR_FRONTIER_MODEL"),
        temperature=0,
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": "你要输出严格 JSON，字段只有 title、priority、tasks。",
            },
            {
                "role": "user",
                "content": requirement,
            },
        ],
    )

    text = response.choices[0].message.content or "{}"
    parsed = json.loads(text)
    return validate_plan(parsed)

print(create_project_plan("做一个支持 RAG 和工单工具调用的企业知识助手"))`,
    },
  },
  {
    id: "rag",
    title: "RAG 检索增强",
    summary: "让模型回答前先去查你自己的资料，而不是靠训练期记忆硬答。",
    bullets: [
      "RAG 的核心不是“塞文档”，而是“先找最相关片段”。",
      "召回质量、切块策略、引用输出，三者一起决定体验。",
      "一开始可以用最朴素的向量检索原型，别急着上复杂链路。",
    ],
    snippets: {
      ts: String.raw`type DocumentChunk = {
  id: string;
  text: string;
  embedding: number[];
};

const knowledgeBase: DocumentChunk[] = [
  {
    id: "doc-1",
    text: "RAG 的第一步是把文档切块，再为每个块生成 embedding。",
    embedding: [0.91, 0.12, 0.08],
  },
  {
    id: "doc-2",
    text: "召回后要把最相关片段和用户问题一起发给模型，必要时附带来源。",
    embedding: [0.88, 0.2, 0.11],
  },
  {
    id: "doc-3",
    text: "如果文档切块过大，召回往往不精确；切块过小，又会丢上下文。",
    embedding: [0.8, 0.18, 0.22],
  },
];

function cosineSimilarity(left: number[], right: number[]) {
  const dot = left.reduce((sum, value, index) => sum + value * right[index], 0);
  const leftNorm = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightNorm = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));
  return dot / (leftNorm * rightNorm);
}

async function embedText(text: string): Promise<number[]> {
  return [0.9, 0.16, 0.14];
}

async function retrieve(query: string, topK = 2) {
  const queryEmbedding = await embedText(query);

  return knowledgeBase
    .map((chunk) => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((first, second) => second.score - first.score)
    .slice(0, topK);
}

async function answerWithRag(question: string) {
  const contexts = await retrieve(question);
  const contextText = contexts
    .map((item, index) => \`资料\${index + 1}: \${item.text}\`)
    .join("\n");

  const prompt = [
    "请严格基于资料回答，不确定就明确说不知道。",
    contextText,
    \`问题: \${question}\`,
  ].join("\n\n");

  return prompt;
}

answerWithRag("RAG 为什么要切块？").then(console.log);`,
      py: String.raw`from math import sqrt

knowledge_base = [
    {
        "id": "doc-1",
        "text": "RAG 的第一步是把文档切块，再为每个块生成 embedding。",
        "embedding": [0.91, 0.12, 0.08],
    },
    {
        "id": "doc-2",
        "text": "召回后要把最相关片段和用户问题一起发给模型，必要时附带来源。",
        "embedding": [0.88, 0.2, 0.11],
    },
    {
        "id": "doc-3",
        "text": "如果文档切块过大，召回往往不精确；切块过小，又会丢上下文。",
        "embedding": [0.8, 0.18, 0.22],
    },
]

def cosine_similarity(left, right):
    dot = sum(value * right[index] for index, value in enumerate(left))
    left_norm = sqrt(sum(value * value for value in left))
    right_norm = sqrt(sum(value * value for value in right))
    return dot / (left_norm * right_norm)

def embed_text(text: str):
    return [0.9, 0.16, 0.14]

def retrieve(query: str, top_k: int = 2):
    query_embedding = embed_text(query)
    ranked = []
    for chunk in knowledge_base:
        score = cosine_similarity(query_embedding, chunk["embedding"])
        ranked.append({**chunk, "score": score})
    ranked.sort(key=lambda item: item["score"], reverse=True)
    return ranked[:top_k]

def answer_with_rag(question: str) -> str:
    contexts = retrieve(question)
    context_text = "\n".join(
        [f'资料{index + 1}: {item["text"]}' for index, item in enumerate(contexts)]
    )
    return f"请严格基于资料回答，不确定就明确说不知道。\n\n{context_text}\n\n问题: {question}"

print(answer_with_rag("RAG 为什么要切块？"))`,
    },
  },
  {
    id: "tooling",
    title: "工具调用",
    summary: "模型最有价值的升级，是从“会说”变成“会调系统做事”。",
    bullets: [
      "工具最好是白名单式注册，而不是让模型任意执行代码。",
      "高风险动作前要人工确认，低风险动作可自动执行。",
      "工具结果也要重新喂回模型，形成 observation。",
    ],
    snippets: {
      ts: String.raw`type ToolResult = {
  toolName: string;
  content: string;
};

const tools = {
  searchDocs: async (keyword: string): Promise<ToolResult> => ({
    toolName: "searchDocs",
    content: \`找到与 \${keyword} 相关的 3 篇内部文档\`,
  }),
  createTicket: async (title: string): Promise<ToolResult> => ({
    toolName: "createTicket",
    content: \`工单已创建: \${title}\`,
  }),
};

type ToolPlan = {
  action: "answer" | "searchDocs" | "createTicket";
  input: string;
};

async function runToolPlan(plan: ToolPlan) {
  if (plan.action === "answer") {
    return \`直接回答用户: \${plan.input}\`;
  }

  const tool = tools[plan.action];
  const result = await tool(plan.input);
  return \`工具 \${result.toolName} 返回: \${result.content}\`;
}

async function handleUserTask() {
  const modelPlan: ToolPlan = {
    action: "searchDocs",
    input: "RAG 切块策略",
  };

  const observation = await runToolPlan(modelPlan);
  return \`下一轮把 observation 再交给模型: \${observation}\`;
}

handleUserTask().then(console.log);`,
      py: String.raw`from typing import TypedDict, Literal

class ToolPlan(TypedDict):
    action: Literal["answer", "searchDocs", "createTicket"]
    input: str

async def search_docs(keyword: str) -> str:
    return f"找到与 {keyword} 相关的 3 篇内部文档"

async def create_ticket(title: str) -> str:
    return f"工单已创建: {title}"

async def run_tool_plan(plan: ToolPlan) -> str:
    if plan["action"] == "answer":
        return f"直接回答用户: {plan['input']}"
    if plan["action"] == "searchDocs":
        result = await search_docs(plan["input"])
        return f"工具 searchDocs 返回: {result}"
    result = await create_ticket(plan["input"])
    return f"工具 createTicket 返回: {result}"

async def handle_user_task() -> str:
    model_plan: ToolPlan = {
        "action": "searchDocs",
        "input": "RAG 切块策略",
    }
    observation = await run_tool_plan(model_plan)
    return f"下一轮把 observation 再交给模型: {observation}"`,
    },
  },
  {
    id: "agent",
    title: "Agent 编排",
    summary: "Agent 的本质是受控循环：计划、行动、观察、反思、结束。",
    bullets: [
      "一定要设置 maxSteps，避免无限循环。",
      "危险动作要审批，普通动作可以自动跑。",
      "Agent 的价值在复杂多步任务，不在所有任务都用。",
    ],
    snippets: {
      ts: String.raw`type AgentState = {
  goal: string;
  steps: string[];
  observations: string[];
  done: boolean;
};

async function planNextStep(state: AgentState) {
  if (state.steps.length === 0) {
    return "先检索公司知识库";
  }

  if (state.steps.length === 1) {
    return "根据检索结果生成实施方案";
  }

  return "输出最终结果";
}

async function executeStep(step: string) {
  if (step.includes("检索")) {
    return "已找到 5 条与需求相关的内部资料";
  }

  if (step.includes("实施方案")) {
    return "方案包含里程碑、风险点和人力估算";
  }

  return "最终输出已整理完成";
}

async function runAgent(goal: string, maxSteps = 4) {
  const state: AgentState = {
    goal,
    steps: [],
    observations: [],
    done: false,
  };

  while (!state.done && state.steps.length < maxSteps) {
    const nextStep = await planNextStep(state);
    const observation = await executeStep(nextStep);

    state.steps.push(nextStep);
    state.observations.push(observation);

    if (nextStep.includes("最终结果")) {
      state.done = true;
    }
  }

  return state;
}

runAgent("给知识库助手补一个 RAG 优化方案").then(console.log);`,
      py: String.raw`from dataclasses import dataclass, field

@dataclass
class AgentState:
    goal: str
    steps: list[str] = field(default_factory=list)
    observations: list[str] = field(default_factory=list)
    done: bool = False

def plan_next_step(state: AgentState) -> str:
    if len(state.steps) == 0:
        return "先检索公司知识库"
    if len(state.steps) == 1:
        return "根据检索结果生成实施方案"
    return "输出最终结果"

def execute_step(step: str) -> str:
    if "检索" in step:
        return "已找到 5 条与需求相关的内部资料"
    if "实施方案" in step:
        return "方案包含里程碑、风险点和人力估算"
    return "最终输出已整理完成"

def run_agent(goal: str, max_steps: int = 4) -> AgentState:
    state = AgentState(goal=goal)
    while not state.done and len(state.steps) < max_steps:
        next_step = plan_next_step(state)
        observation = execute_step(next_step)
        state.steps.append(next_step)
        state.observations.append(observation)
        if "最终结果" in next_step:
            state.done = True
    return state

print(run_agent("给知识库助手补一个 RAG 优化方案"))`,
    },
  },
];

const projects = [
  {
    title: "项目一：Prompt Playground",
    description: "做一个可以切换系统提示词、模型和温度参数的对话实验台。",
    outcome: "你会真正理解 Prompt 为什么像任务规格书。",
    tags: ["第 1-2 周", "低门槛", "快速见效"],
  },
  {
    title: "项目二：企业知识问答助手",
    description: "给内部文档做切块、检索、引用，完成一个可追溯答案的 RAG 助手。",
    outcome: "你会理解检索增强的关键瓶颈不只在模型。",
    tags: ["第 3-4 周", "RAG", "文档系统"],
  },
  {
    title: "项目三：工单 / 查询双工具 Copilot",
    description: "让模型既能查文档，也能调用工单系统，学会工具编排。",
    outcome: "你会感受到“会说”与“会干活”之间的本质差别。",
    tags: ["第 4-6 周", "工具调用", "自动化"],
  },
  {
    title: "毕业作品：企业 AI 平台底座",
    description: "做出统一网关、模型路由、评测、日志与 Guardrails 的最小平台。",
    outcome: "从做单点 Demo，升级成做可复用的 AI 基础设施。",
    tags: ["第 7-8 周", "平台化", "生产级"],
  },
];

const state = {
  roadmapId: roadmap[0].id,
  weekId: fullCurriculum[0].id,
  lessonId: fullCurriculum[0].lessons[0].id,
  conceptId: concepts[0].id,
  architectureId: architecture[0].id,
  labId: labs[0].id,
  language: "ts",
};

function renderMetrics() {
  const container = document.getElementById("metric-grid");
  container.innerHTML = metrics
    .map(
      (metric) => `
        <article class="metric-card">
          <span class="eyebrow">${metric.label}</span>
          <strong>${metric.value}</strong>
          <p>${metric.description}</p>
        </article>
      `,
    )
    .join("");
}

function renderFrontier() {
  const container = document.getElementById("frontier-grid");
  container.innerHTML = frontierModels
    .map(
      (item) => `
        <article class="card">
          <span class="eyebrow">能力定位</span>
          <h4>${item.title}</h4>
          <p>${item.summary}</p>
          <div class="detail-grid">
            <div class="mini-card">
              <strong>适合场景</strong>
              <span>${item.fit}</span>
            </div>
            <div class="mini-card">
              <strong>教学重点</strong>
              <span>${item.note}</span>
            </div>
          </div>
          <div class="tag-row">
            ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function renderRoadmapList() {
  const container = document.getElementById("timeline-list");
  container.innerHTML = roadmap
    .map(
      (item) => `
        <button class="timeline-item ${state.roadmapId === item.id ? "active" : ""}" data-roadmap-id="${item.id}">
          <strong>${item.label}</strong>
          <small>${item.title}</small>
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-roadmap-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.roadmapId = button.dataset.roadmapId;
      renderRoadmapList();
      renderRoadmapDetail();
    });
  });
}

function renderRoadmapDetail() {
  const current = roadmap.find((item) => item.id === state.roadmapId);
  const container = document.getElementById("timeline-detail");
  container.innerHTML = `
    <span class="eyebrow">${current.label}</span>
    <h4>${current.title}</h4>
    <p>${current.goal}</p>
    <div class="detail-grid">
      <div class="mini-card">
        <strong>学习重心</strong>
        <span>${current.focus}</span>
      </div>
      <div class="mini-card">
        <strong>风险提醒</strong>
        <span>${current.risks}</span>
      </div>
    </div>
    <h4>阶段产出</h4>
    <ul>
      ${current.deliverables.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function getCurrentWeek() {
  return fullCurriculum.find((item) => item.id === state.weekId) || fullCurriculum[0];
}

function renderCourseOverview() {
  const container = document.getElementById("course-overview");
  if (!container) {
    return;
  }

  container.innerHTML = curriculumOverview
    .map(
      (item) => `
        <article class="card">
          <span class="eyebrow">${item.period}</span>
          <h4>${item.title}</h4>
          <p>${item.summary}</p>
          <div class="tag-row">
            ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function renderWeekList() {
  const container = document.getElementById("week-list");
  if (!container) {
    return;
  }

  container.innerHTML = fullCurriculum
    .map(
      (item) => `
        <button class="timeline-item ${state.weekId === item.id ? "active" : ""}" data-week-id="${item.id}">
          <strong>${item.label}</strong>
          <small>${item.title}</small>
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-week-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const week = fullCurriculum.find((item) => item.id === button.dataset.weekId);
      state.weekId = week.id;
      state.lessonId = week.lessons[0].id;
      renderWeekList();
      renderWeekDetail();
      renderLessonList();
      renderLessonDetail();
    });
  });
}

function renderWeekDetail() {
  const current = getCurrentWeek();
  const container = document.getElementById("week-detail");
  if (!container) {
    return;
  }

  container.innerHTML = `
    <span class="eyebrow">${current.stage}</span>
    <h4>${current.label} · ${current.title}</h4>
    <p>${current.summary}</p>
    <div class="detail-grid">
      <div class="mini-card">
        <strong>本周产出</strong>
        <span>${current.output}</span>
      </div>
      <div class="mini-card">
        <strong>学习心法</strong>
        <span>${current.mindset}</span>
      </div>
    </div>
    <h4>本周目标</h4>
    <ul>
      ${current.goals.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function renderLessonList() {
  const current = getCurrentWeek();
  const container = document.getElementById("lesson-list");
  if (!container) {
    return;
  }

  container.innerHTML = current.lessons
    .map(
      (item) => `
        <button class="lesson-item ${state.lessonId === item.id ? "active" : ""}" data-lesson-id="${item.id}">
          <strong>${item.label} · ${item.title}</strong>
          <small>${item.type} · ${item.duration}</small>
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-lesson-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.lessonId = button.dataset.lessonId;
      renderLessonList();
      renderLessonDetail();
    });
  });
}

function renderLessonDetail() {
  const week = getCurrentWeek();
  const current =
    week.lessons.find((item) => item.id === state.lessonId) || week.lessons[0];
  const container = document.getElementById("lesson-detail");
  if (!container) {
    return;
  }

  container.innerHTML = `
    <span class="eyebrow">${current.type}</span>
    <h4>${current.title}</h4>
    <div class="lesson-meta">
      <span class="tag">${week.label}</span>
      <span class="tag">${current.duration}</span>
      <span class="tag">${week.stage}</span>
    </div>
    <div class="lesson-section">
      <h5>为什么学</h5>
      <p>${current.why}</p>
    </div>
    <div class="detail-grid">
      <div class="mini-card">
        <strong>通俗理解</strong>
        <span>${current.easy}</span>
      </div>
      <div class="mini-card">
        <strong>深入理解</strong>
        <span>${current.deep}</span>
      </div>
    </div>
    <div class="lesson-section">
      <h5>课堂流程</h5>
      <ul>
        ${current.steps.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>
    <div class="detail-grid">
      <div class="mini-card">
        <strong>课堂演示</strong>
        <span>${current.demo}</span>
      </div>
      <div class="mini-card">
        <strong>课后作业</strong>
        <span>${current.homework}</span>
      </div>
      <div class="mini-card">
        <strong>学完收获</strong>
        <span>${current.result}</span>
      </div>
    </div>
    <div class="lesson-section">
      <h5>常见坑</h5>
      <ul>
        ${current.pitfalls.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>
    <div class="lesson-section">
      <h5>复盘题</h5>
      <ul>
        ${current.questions.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderConceptList() {
  const container = document.getElementById("concept-list");
  container.innerHTML = concepts
    .map(
      (item) => `
        <button class="chip ${state.conceptId === item.id ? "active" : ""}" data-concept-id="${item.id}">
          ${item.title}
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-concept-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.conceptId = button.dataset.conceptId;
      renderConceptList();
      renderConceptDetail();
    });
  });
}

function renderConceptDetail() {
  const current = concepts.find((item) => item.id === state.conceptId);
  const container = document.getElementById("concept-detail");
  container.innerHTML = `
    <span class="eyebrow">Concept</span>
    <h4>${current.title}</h4>
    <div class="detail-grid">
      <div class="mini-card">
        <strong>生活类比</strong>
        <span>${current.analogy}</span>
      </div>
      <div class="mini-card">
        <strong>工程意义</strong>
        <span>${current.engineering}</span>
      </div>
    </div>
    <h4>一句话本质</h4>
    <p>${current.core}</p>
    <h4>常见误区</h4>
    <p>${current.pitfall}</p>
  `;
}

function renderArchitectureList() {
  const container = document.getElementById("architecture-flow");
  container.innerHTML = architecture
    .map(
      (item, index) => `
        <button class="flow-step ${state.architectureId === item.id ? "active" : ""}" data-architecture-id="${item.id}">
          <strong>${index + 1}. ${item.title}</strong>
          <small>${item.summary}</small>
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-architecture-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.architectureId = button.dataset.architectureId;
      renderArchitectureList();
      renderArchitectureDetail();
    });
  });
}

function renderArchitectureDetail() {
  const current = architecture.find((item) => item.id === state.architectureId);
  const container = document.getElementById("architecture-detail");
  container.innerHTML = `
    <span class="eyebrow">System Layer</span>
    <h4>${current.title}</h4>
    <p>${current.detail}</p>
    <div class="mini-card">
      <strong>你要记住</strong>
      <span>${current.summary}</span>
    </div>
  `;
}

function renderLabTabs() {
  const container = document.getElementById("lab-tabs");
  container.innerHTML = labs
    .map(
      (item) => `
        <button class="tab ${state.labId === item.id ? "active" : ""}" data-lab-id="${item.id}">
          ${item.title}
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-lab-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.labId = button.dataset.labId;
      renderLabTabs();
      renderLabDetail();
      renderCodeBlock();
    });
  });
}

function renderLanguageTabs() {
  const languages = [
    { id: "ts", label: "Node / TS" },
    { id: "py", label: "Python" },
  ];

  const container = document.getElementById("language-tabs");
  container.innerHTML = languages
    .map(
      (item) => `
        <button class="tab ${state.language === item.id ? "active" : ""}" data-language-id="${item.id}">
          ${item.label}
        </button>
      `,
    )
    .join("");

  container.querySelectorAll("[data-language-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.language = button.dataset.languageId;
      renderLanguageTabs();
      renderCodeBlock();
    });
  });
}

function renderLabDetail() {
  const current = labs.find((item) => item.id === state.labId);
  const container = document.getElementById("lab-detail");
  container.innerHTML = `
    <span class="eyebrow">Lab</span>
    <h4>${current.title}</h4>
    <p>${current.summary}</p>
    <h4>你应该学会</h4>
    <ul>
      ${current.bullets.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function renderCodeBlock() {
  const current = labs.find((item) => item.id === state.labId);
  const title = document.getElementById("code-title");
  const block = document.getElementById("code-block");
  title.textContent = `${current.title} · ${state.language === "ts" ? "Node / TS" : "Python"}`;
  block.textContent = current.snippets[state.language];
}

function renderProjects() {
  const container = document.getElementById("project-grid");
  container.innerHTML = projects
    .map(
      (item) => `
        <article class="card">
          <span class="eyebrow">Project</span>
          <h4>${item.title}</h4>
          <p>${item.description}</p>
          <div class="detail-grid">
            <div class="mini-card">
              <strong>完成后你会得到</strong>
              <span>${item.outcome}</span>
            </div>
          </div>
          <div class="tag-row">
            ${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function registerCopyButton() {
  const button = document.getElementById("copy-code");
  button.addEventListener("click", async () => {
    const current = labs.find((item) => item.id === state.labId);
    const content = current.snippets[state.language];

    try {
      await navigator.clipboard.writeText(content);
      button.textContent = "已复制";
      setTimeout(() => {
        button.textContent = "复制代码";
      }, 1200);
    } catch (error) {
      button.textContent = "复制失败";
      setTimeout(() => {
        button.textContent = "复制代码";
      }, 1200);
    }
  });
}

function init() {
  renderMetrics();
  renderFrontier();
  renderRoadmapList();
  renderRoadmapDetail();
  renderCourseOverview();
  renderWeekList();
  renderWeekDetail();
  renderLessonList();
  renderLessonDetail();
  renderConceptList();
  renderConceptDetail();
  renderArchitectureList();
  renderArchitectureDetail();
  renderLabTabs();
  renderLanguageTabs();
  renderLabDetail();
  renderCodeBlock();
  renderProjects();
  registerCopyButton();
}

init();
