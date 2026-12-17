import { useMemo, useState } from "react";
import { assetUrl } from "../utils/assets";
import useTextResource from "../hooks/useTextResource";
import MarkdownRenderer from "./MarkdownRenderer";

const languageOptions = [
  { id: "js", label: "Node / JS" },
  { id: "py", label: "Python" },
];

function formatOutput(output) {
  if (typeof output === "string") {
    return output;
  }

  return JSON.stringify(output, null, 2);
}

export default function DemoLabPanel({
  week,
  demo,
  runHistory = [],
  onSaveRuns = () => {},
}) {
  const validationMode = demo.mode === "validation";
  const runLabel = demo.runLabel || (validationMode ? "校验 JSON" : "运行本地模拟");
  const [input, setInput] = useState(demo.defaultInput);
  const [output, setOutput] = useState("");
  const [message, setMessage] = useState("");
  const [codeLanguage, setCodeLanguage] = useState("js");

  const selectedExampleFile = useMemo(
    () => demo.exampleFiles[codeLanguage],
    [codeLanguage, demo.exampleFiles],
  );

  const {
    text: codeText,
    loading: codeLoading,
    error: codeError,
    retry,
  } = useTextResource(selectedExampleFile);

  const setupGuide = useTextResource(demo.setupGuide || null);

  function handleRunDemo() {
    if (!input.trim()) {
      setMessage(`先填写“${demo.inputLabel}”，再点击“${runLabel}”。`);
      return;
    }
    try {
      const result = demo.run({
        input: validationMode ? input : input.trim(),
        previousRuns: runHistory,
      });
      const formatted = demo.formatResult ? demo.formatResult(result) : formatOutput(result);
      onSaveRuns(
        [
          { timestamp: new Date().toISOString(), input, result: formatted },
          ...runHistory,
        ].slice(0, 5),
      );
      setOutput(formatted);
      setMessage(
        validationMode
          ? result.valid
            ? demo.validMessage || "结构校验通过；还需检查业务事实。"
            : "校验未通过，请根据错误位置修改后重试。"
          : "本地模拟完成，未调用真实模型。",
      );
    } catch {
      setMessage("实验无法处理当前输入，请检查后重试。");
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(codeText);
      setMessage("代码已复制。");
    } catch {
      setMessage("无法自动复制，请选中下方代码手动复制。");
    }
  }

  const prerequisites = demo.prerequisites || [
    "先读完本课的为什么学",
    "知道本周核心概念在解决什么问题",
  ];
  const doneCriteria = demo.doneCriteria || [
    "你能运行一次 Demo 并解释输出结果",
    "你能把输入改成自己的业务问题再跑一次",
  ];
  const commonErrors = demo.commonErrors || [
    "只看结果，不知道每一步在干什么",
    "改了输入，但没有观察输出结构变化",
  ];
  const estimatedMinutes = demo.estimatedMinutes || 20;

  return (
    <section className="demo-layout">
      <div className="card demo-card">
        <span className="eyebrow">Guided Lab</span>
        <h3>{week.label} · 动手实验室</h3>
        <p className="muted-text">{demo.description}</p>
        <div className="notice">
          {validationMode
            ? demo.validationNotice || "本地真实校验 · 在浏览器检查 JSON 语法、必填字段和类型。无需密钥，不发送网络请求。"
            : "本地教学模拟 · 不调用真实模型、不收费。检索分数、模型回答和执行结果用于演示流程；真实调用请阅读示例，在自己的受控环境运行。"}
        </div>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>实验主题</strong>
            <span>{demo.title}</span>
          </div>
          <div className="mini-card">
            <strong>预计时间</strong>
            <span>{estimatedMinutes} 分钟</span>
          </div>
        </div>

        <div className="section-block">
          <strong>前置知识</strong>
          <ul>
            {prerequisites.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="section-block">
          <strong>操作步骤</strong>
          <ol className="goal-list">
            {(
              demo.steps || [
                "阅读上方实验主题，写下你预期会看到的结果。",
                "修改下面的输入，运行本地模拟，观察请求与输出结构。",
                "再换一个输入比较差异。模拟只展示流程；真实模型效果需要运行示例并单独评测。",
              ]
            ).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        {demo.samples && (
          <div className="action-row" aria-label="选择校验练习样例">
            {demo.samples.map((sample) => (
              <button
                className="secondary-button"
                key={sample.label}
                onClick={() => {
                  setInput(sample.input);
                  setOutput("");
                  setMessage(`已载入${sample.label}，点击“${runLabel}”观察结果。`);
                }}
              >
                {sample.label}
              </button>
            ))}
          </div>
        )}
        <label className="field">
          <span>{demo.inputLabel}</span>
          <textarea
            rows={4}
            maxLength={4000}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={demo.placeholder}
          />
        </label>

        <div className="action-row">
          <button className="primary-button" onClick={handleRunDemo}>
            {runLabel}
          </button>
        </div>

        <p role="status">{message}</p>
        <div className="section-block">
          <strong>运行结果</strong>
          <pre className="demo-output">
            <code>{output || `点击“${runLabel}”后，这里会显示结果。`}</code>
          </pre>
        </div>

        <div className="section-block">
          <strong>完成标准</strong>
          <ul>
            {doneCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="section-block">
          <strong>常见报错</strong>
          <ul>
            {commonErrors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="section-block">
          <strong>最近运行记录 · 最多保留 5 次</strong>
          {runHistory.length === 0 ? (
            <p className="empty-state">还没有运行记录。</p>
          ) : (
            <div className="history-list">
              {runHistory.map((record, index) => (
                <article
                  key={`${record.timestamp}-${index}`}
                  className="mini-card"
                >
                  <strong>
                    {new Date(record.timestamp).toLocaleTimeString("zh-CN")}
                  </strong>
                  <span>输入：{record.input}</span>
                  <pre className="history-output">
                    <code>{record.result}</code>
                  </pre>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card code-card">
        <div className="code-head-row">
          <div>
            <span className="eyebrow">Example Code</span>
            <h3>课件示例代码</h3>
          </div>
          <div className="action-row">
            {languageOptions.map((option) => (
              <button
                key={option.id}
                className={`view-button ${codeLanguage === option.id ? "active" : ""}`}
                onClick={() => setCodeLanguage(option.id)}
              >
                {option.label}
              </button>
            ))}
            <a
              className="secondary-button"
              href={assetUrl(selectedExampleFile)}
              download
            >
              下载代码
            </a>
            <button
              className="ghost-button"
              disabled={codeLoading || !!codeError || !codeText}
              onClick={handleCopyCode}
            >
              复制代码
            </button>
          </div>
        </div>
        <p className="muted-text">
          浏览器中不会执行这些脚本。下载后先阅读代码；在终端用 node 文件名.mjs
          或 python3 文件名.py 运行。涉及真实 API
          的脚本需自行配置环境变量与预算。
        </p>
        {codeLanguage === "js" && demo.supportFiles && (
          <div className="notice">
            Node 示例需要下列模块，请下载到与主脚本相同的目录：
            {demo.supportFiles.map((file) => (
              <a
                className="secondary-button"
                href={assetUrl(file.path)}
                download
                key={file.path}
              >
                {file.label}
              </a>
            ))}
          </div>
        )}
        {demo.setupGuide && (
          <details className="setup-guide">
            <summary>首次运行与排错指南</summary>
            {setupGuide.loading ? (
              <p role="status">正在加载运行指南…</p>
            ) : setupGuide.error ? (
              <div role="alert">
                <p>{setupGuide.error}</p>
                <button className="secondary-button" onClick={setupGuide.retry}>
                  重试加载运行指南
                </button>
              </div>
            ) : (
              <MarkdownRenderer
                markdown={setupGuide.text}
                emptyText="运行指南暂不可用。"
              />
            )}
            <a
              className="secondary-button"
              href={assetUrl(demo.setupGuide)}
              download
            >
              下载运行指南
            </a>
          </details>
        )}
        {codeError && (
          <div role="alert">
            <p>{codeError}</p>
            <button className="secondary-button" onClick={retry}>
              重试加载代码
            </button>
          </div>
        )}
        <pre className="demo-output code-output">
          <code>{codeLoading ? "正在加载示例代码..." : codeText}</code>
        </pre>
      </div>
    </section>
  );
}
