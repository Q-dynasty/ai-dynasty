const modules = [
  {
    title: "模型接入",
    summary: "离线演示模型与 OpenAI 兼容 HTTP 客户端，覆盖超时、HTTP 错误、网络错误和空响应处理。",
  },
  {
    title: "Prompt 工程",
    summary: "系统提示词、任务提示词和 RAG 提示词模板，约束任务范围、输入和输出。",
  },
  {
    title: "结构化输出",
    summary: "JSON 语法解析、字段类型、枚举值、必填项和额外字段校验。",
  },
  {
    title: "本地 RAG",
    summary: "Markdown 切块、关键词检索、上下文拼装和来源编号。",
  },
  {
    title: "Tool Calling",
    summary: "文档检索、创建工单、高风险删除拦截，完成工具参数校验和风险分级。",
  },
  {
    title: "Agent 闭环",
    summary: "规划、检索、建单、观察结果、最大轮数、结束条件和状态保存。",
  },
  {
    title: "Guardrails",
    summary: "空输入拦截、长度限制、密钥脱敏和高风险工具审批。",
  },
  {
    title: "基础评测",
    summary: "检索召回、Agent 闭环、输入护栏三类离线用例，作为后续回归基线。",
  },
];

const commands = [
  "cd career-lab",
  "PYTHONPATH=src python3 -m ai_career_lab demo",
  "python3 -m unittest discover -s tests -v",
];

export default function CareerLabPanel() {
  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">CAREER LAB · OFFLINE PRACTICE</span>
          <h2>Python 求职导向实战练习</h2>
          <p>
            适合有编程基础、刚接触 AI 应用开发的学习者。默认离线运行，不访问网络，也不需要 API
            Key。
          </p>
          <div className="action-row">
            <a
              className="primary-button"
              href="https://github.com/Q-dynasty/ai-dynasty/tree/main/career-lab"
              target="_blank"
              rel="noreferrer"
            >
              查看源码 ↗
            </a>
            <span className="tag">25 个离线测试用例通过</span>
          </div>
        </div>
        <div className="today-card">
          <span className="eyebrow">毕业项目主线</span>
          <h3>企业知识库 + 工单 Agent</h3>
          <p>把 RAG、工具调用、Agent 闭环、护栏和评测串成一个可讲解的小项目。</p>
          <div className="today-divider" />
          <small>当前覆盖</small>
          <strong>模型调用 / Prompt / JSON / RAG / Tool / Agent / Eval / Guardrails</strong>
        </div>
      </section>

      <section className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">MODULE MAP</span>
            <h3>模块与岗位能力对应</h3>
          </div>
          <span className="tag">Python 标准库实现</span>
        </div>
        <div className="stage-grid career-module-grid">
          {modules.map((item) => (
            <div key={item.title} className="stage-card">
              <strong>{item.title}</strong>
              <span>{item.summary}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">RUN LOCALLY</span>
            <h3>本地运行命令</h3>
          </div>
          <span className="tag">无需安装第三方 Python 包</span>
        </div>
        <p className="muted-text">
          GitHub Pages 只展示课程说明和项目入口；Python 代码需要克隆仓库后在本地终端运行。
        </p>
        <pre className="code-output">{commands.join("\n")}</pre>
      </section>

      <section className="discovery-banner">
        <div>
          <span className="eyebrow">NEXT STEP</span>
          <h3>从离线闭环走向生产工程。</h3>
          <p>
            当前版本使用关键词检索和教学规则决策；下一步可补 Embedding、向量库、混合检索、重排、FastAPI
            接口、Docker 部署和成本时延统计。
          </p>
        </div>
      </section>
    </>
  );
}
