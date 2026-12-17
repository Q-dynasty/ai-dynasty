# career-lab：面向 AI 应用开发岗位的入门实战练习

这个目录是 ai-dynasty 项目的求职导向实践模块，适合**有编程基础、但第一次做 AI 应用开发**的人使用。默认离线运行，不依赖外网、不需要 API Key，测试也不访问真实模型。

## 1. 你会练到什么

| 模块 | 对应岗位要求 | 代码位置 |
| --- | --- | --- |
| 配置与模型客户端 | LLM API 接入、超时、错误处理、密钥隔离 | `src/ai_career_lab/config.py`、`models.py` |
| Prompt 模板 | 角色、任务、输入、输出约束 | `src/ai_career_lab/prompts.py` |
| Schema 校验 | 结构化 JSON、字段类型、枚举、解析失败处理 | `src/ai_career_lab/schema.py` |
| 本地 RAG | Markdown 切块、检索、上下文拼装、来源标注 | `src/ai_career_lab/rag.py`、`data/docs/` |
| Tool Calling | 工具 Schema、本地执行、参数校验、风险分级 | `src/ai_career_lab/tools.py` |
| Agent 闭环 | 规划、执行、观察、最大轮数、结束条件、状态 | `src/ai_career_lab/agent.py` |
| Guardrails | 空输入拦截、长度限制、密钥脱敏、高风险审批 | `src/ai_career_lab/guardrails.py` |
| Eval | 检索召回、Agent 闭环、护栏基础评测 | `src/ai_career_lab/eval.py` |
| CLI | 把模块串成可运行命令行链路 | `src/ai_career_lab/cli.py` |

## 2. 环境要求

- Python 3.9 或更高版本。
- 不依赖第三方 Python 包；离线练习使用标准库。

## 3. 快速开始

在项目根目录进入本模块：

```bash
cd career-lab
```

跑通最小模型调用（离线演示模型）：

```bash
PYTHONPATH=src python -m ai_career_lab hello --message "介绍 AI 应用开发入门路径"
```

查看结构化输出校验示例：

```bash
PYTHONPATH=src python -m ai_career_lab plan
```

跑本地 RAG 检索：

```bash
PYTHONPATH=src python -m ai_career_lab rag "RAG 为什么需要切块？"
```

跑最小 Agent 闭环：

```bash
PYTHONPATH=src python -m ai_career_lab agent "帮我查 RAG 切块资料，并创建跟进工单"
```

运行基础评测：

```bash
PYTHONPATH=src python -m ai_career_lab eval
```

一次性演示 RAG、Agent 和评测：

```bash
PYTHONPATH=src python -m ai_career_lab demo
```

## 4. 运行测试

```bash
cd career-lab
python -m unittest discover -s tests -v
```

测试覆盖：配置校验、JSON Schema、RAG 检索、工具执行、Agent 闭环、护栏和基础评测。默认全部离线通过。

## 5. 接入真实模型（可选）

离线模式默认开启，不会发送网络请求。准备好 OpenAI 兼容的模型服务后：

1. 复制示例配置：

```bash
cp .env.example .env
```

2. 在 shell 中导出环境变量，或按你的方式加载 `.env`：

```bash
export LLM_DRY_RUN=0
export LLM_MODEL=deepseek-flash
export DEEPSEEK_BASE_URL=https://api.deepseek.com
export DEEPSEEK_API_KEY=你的密钥
```

3. 再次运行命令。代码通过标准库 `urllib` 调用 `/chat/completions`，不需要安装额外 SDK。

注意：

- 密钥只放在环境变量或本地 `.env` 中，不要提交到 Git。
- 模型名、模型权限和可用能力以模型服务商控制台/文档为准。
- 当前 RAG 使用关键词检索；真实 Embedding、向量库、混合检索和重排属于下一步进阶练习。

## 6. 建议阅读顺序

1. `config.py`：先看配置如何默认离线、如何校验地址和超时。
2. `models.py`：理解离线模型和真实 HTTP 客户端共用同一个 `chat(messages, tools)` 接口。
3. `prompts.py`：看系统提示词如何约束任务范围和输出格式。
4. `schema.py`：看 JSON 语法错误和结构错误分别如何返回。
5. `rag.py`：看文档如何切块、打分、排序和拼装上下文。
6. `tools.py`：理解“模型只给调用意图，本地代码才真正执行”。
7. `agent.py`：看状态如何在多步工具调用之间保存。
8. `eval.py`：看一个最小评测集如何判断链路是否跑通。

## 7. 这个版本的边界

为了让 AI 小白先跑通闭环，当前版本有意保留了最小实现：

- Agent 决策是教学规则，不是真实大模型规划。
- 检索是关键词匹配，不是向量语义检索。
- 工单存在内存列表里，不写数据库。
- 评测是基础冒烟用例，不代表生产级评测体系。
- 没有实现 Web 服务、Docker 部署、异步并发和长期记忆；这些可在跑通本模块后逐步加入。

## 8. 下一步可扩展练习

- 把 CLI 包成 FastAPI 接口，增加超时、限流和错误响应。
- 给每个工具补充单元测试和 Badcase 样例。
- 用 Embedding 模型替换关键词检索，接入 Chroma/FAISS/Milvus。
- 增加重排、元数据过滤、检索来源回溯和引用准确率评测。
- 为 Agent 增加短期记忆压缩、失败重试、人工介入和多工具编排。
- 补 Dockerfile、README 运行说明、日志、成本统计和简单压测脚本。
