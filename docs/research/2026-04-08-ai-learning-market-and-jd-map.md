# AI 学习产品 Benchmark 与 JD 覆盖地图

日期：2026-04-08

## 目的

这份文档用于校准当前学习产品的内容方向，确保它不是“自说自话的课程站”，而是同时参考：

- 当前市面上更强的 AI 学习产品形态
- 当前 AI 技术岗真实 JD 的高频要求

## 市面同类产品观察

### 1. 项目化与实战化已经是主流

- LangChain Academy：课程分为 `Quickstart / Foundation / Project`，明显不是纯概念讲解，而是围绕 Agent、Observability、Evaluations 等真实工程主题组织学习。
  - 来源：[LangChain Academy](https://academy.langchain.com/)
- DeepLearning.AI 的 RAG 系列课程：明确强调 `real-world applications`、`evaluation`、`deployment`、`monitoring`、`observability`、`cost vs quality` 等生产化主题。
  - 来源：[RAG Course](https://www.deeplearning.ai/courses/retrieval-augmented-generation-rag/)
  - 来源：[Building and Evaluating Advanced RAG](https://www.deeplearning.ai/alpha/short-courses/building-evaluating-advanced-rag/)

### 2. 领先课程不再停留在 Prompt 或 API 调用

当前强课程普遍覆盖：

- Prompt 设计
- RAG
- Advanced Retrieval
- Evals
- Observability
- Guardrails / Safety
- Production Deployment
- Agent / Tool Use

这意味着我们的课程如果只讲“会调接口”和“会写 Prompt”，在 2026 年已经不够。

### 3. 官方文档也在强化 Eval、Observability、Tool Use

- Google Vertex AI 官方文档已将 `evaluation service`、`adaptive rubrics`、`tool function-call metrics`、`model observability` 做成明确能力模块。
  - 来源：[Gen AI evaluation service overview](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/evaluation-overview)
  - 来源：[Gen AI evaluation service API](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/evaluation)
  - 来源：[Monitor models](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-observability)
- Anthropic 官方文档强调：Prompt 工程之前要先定义成功标准和测试方法；Tool Use、Eval、Guardrails 也是独立工程能力。
  - 来源：[Prompt engineering overview](https://docs.anthropic.com/en/docs/prompt-engineering)
  - 来源：[Create strong empirical evaluations](https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests)
  - 来源：[How to implement tool use](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/implement-tool-use)
  - 来源：[Mitigate jailbreaks and prompt injections](https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks)

## 当前 AI 技术岗 JD 高频要求

以下为 2026-04-08 检查到的代表性公开 JD 样本：

- [Bobsled AI Engineer](https://jobs.ashbyhq.com/bobsled/fdda4ddc-27a1-427c-81d5-77f7ec445271)
- [Robots & Pencils AI Engineer](https://job-boards.greenhouse.io/robotsandpencils/jobs/5096135008)
- [Onit AI Engineer](https://jobs.lever.co/onit/561f639d-692b-4f78-9bcd-85b6da768a24)
- [G2 Senior AI Engineer](https://jobs.ashbyhq.com/g2/0f6b6ad9-4c09-40bc-9db8-d8e267f8ce1b)
- [Particle41 AI Engineer](https://job-boards.greenhouse.io/particle41llc/jobs/4973733008)
- [WGSN AI Engineer](https://jobs.lever.co/wgsn/34867494-a16c-49d5-a584-64e842a96e87)
- [CoreStory AI Engineer](https://job-boards.greenhouse.io/corestory/jobs/4984207007)

### 高频能力主题

综合这些 JD，重复出现的要求主要是：

1. Prompt Engineering
2. RAG
3. Retrieval / Chunking / Rerank / Citations
4. Tool Calling / Agentic Workflows
5. Context Engineering
6. Evaluation Harness / Golden Set / Regression Suite
7. Observability / Monitoring / Troubleshooting
8. Guardrails / Safety / Hallucination Mitigation
9. Production Deployment / API / Microservices / Cloud
10. Cost / Latency / Reliability Tradeoff
11. 数据集整理与实验闭环
12. 能把原型做成 production-ready 系统

### 明显增强中的主题

相比早期“Prompt + API”时代，现在 JD 更常要求：

- 多 Agent / Specialist Routing
- Release gates 与持续评测
- Online metrics 与 A/B 实验
- 语音、实时系统或低延迟交互
- MCP、外部工具编排、企业工作流接入

## 对当前学习产品的内容要求

为了覆盖当前市场，我们的产品必须至少保证：

### 必修主线

1. 最小调用与 Prompt 规格
2. 结构化输出与程序消费
3. RAG 与引用回答
4. Advanced Retrieval 与效果分析
5. Tool Calling 与 Agent 工作流
6. Context Engineering
7. Eval / Regression / Rubrics
8. Guardrails / Safety
9. Observability / Logging / Monitoring
10. Deployment / Routing / Caching / Cost

### 每个阶段都必须有的“产品级教学要素”

- 为什么学
- 通俗解释
- 工程解释
- 真实案例
- 常见误区
- 放到当前项目里怎么用
- 实验室
- 验收标准
- 完成证据
- JD 高频关键词
- 简历成果
- 面试表达

## 当前项目已覆盖情况

本轮改造后，产品已对齐以下方向：

- 首页：项目驱动入口
- 项目闯关：阶段交付物清晰化
- 阶段学习包：把课时、实验、验收标准、岗位映射合并
- 课时页：新增真实案例、常见误区、项目应用、面试表达
- 实验页：新增预期输出、排查步骤、完成证据、挑战升级
- 求职地图：新增阶段 JD 覆盖、简历成果、面试表达
- 文档库：新增知识图谱入口

## 下一步建议

如果继续迭代，优先级建议如下：

1. 把 `Eval / Observability / Deployment` 三段内容继续深化成更完整的案例与实验
2. 给每个阶段新增“企业级失败案例”与“排错演练”
3. 增加更细粒度的 JD 覆盖统计与岗位路线筛选
4. 增加“项目答辩模式”，把学习结果自动整理成简历项目与面试答案
