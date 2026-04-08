import { useEffect, useMemo, useState } from "react";
import { resolvePublicPath } from "../utils/path";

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

export default function DemoLabPanel({ week, demo }) {
  const [input, setInput] = useState(demo.defaultInput);
  const [output, setOutput] = useState("");
  const [runHistory, setRunHistory] = useState([]);
  const [codeLanguage, setCodeLanguage] = useState("js");
  const [codeText, setCodeText] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  const selectedExampleFile = useMemo(
    () => demo.exampleFiles[codeLanguage],
    [codeLanguage, demo.exampleFiles],
  );

  useEffect(() => {
    setInput(demo.defaultInput);
    setOutput("");
    setRunHistory([]);
  }, [demo.defaultInput, week.id]);

  useEffect(() => {
    let cancelled = false;
    setCodeLoading(true);

    fetch(resolvePublicPath(selectedExampleFile))
      .then((response) => {
        if (!response.ok) {
          throw new Error("示例代码加载失败");
        }
        return response.text();
      })
      .then((text) => {
        if (!cancelled) {
          setCodeText(text);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCodeText("// 示例代码加载失败");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCodeLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedExampleFile]);

  function handleRunDemo() {
    const result = demo.run({
      input,
      previousRuns: runHistory,
    });

    const nextRecord = {
      timestamp: new Date().toISOString(),
      input,
      result,
    };

    setRunHistory((previous) => [nextRecord, ...previous].slice(0, 5));
    setOutput(formatOutput(result));
  }

  async function handleCopyCode() {
    await navigator.clipboard.writeText(codeText);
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
    <section className="demo-layout" id="demo-lab">
      <div className="card demo-card">
        <span className="eyebrow">Guided Lab</span>
        <h3>
          {week.label} · 动手实验室
        </h3>
        <p className="muted-text">{demo.description}</p>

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

        <label className="field">
          <span>{demo.inputLabel}</span>
          <textarea
            rows={4}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={demo.placeholder}
          />
        </label>

        <div className="action-row">
          <button className="primary-button" onClick={handleRunDemo}>
            运行 Demo
          </button>
        </div>

        <div className="section-block">
          <strong>运行结果</strong>
          <pre className="demo-output">
            <code>{output || "点击“运行 Demo”后，这里会显示结果。"}</code>
          </pre>
        </div>

        <section className="doc-section" id="lab-expected-output">
          <div className="doc-section-head">
            <span className="eyebrow">Output</span>
            <h4>预期输出</h4>
          </div>
          <p>{demo.expectedOutput}</p>
        </section>

        <div className="section-block">
          <strong>完成标准</strong>
          <ul>
            {doneCriteria.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <section className="doc-section" id="lab-troubleshooting">
          <div className="doc-section-head">
            <span className="eyebrow">Fix</span>
            <h4>排查步骤</h4>
          </div>
          <ul>
            {demo.troubleshootingSteps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <div className="section-block">
          <strong>常见报错</strong>
          <ul>
            {commonErrors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <section className="doc-section" id="lab-evidence">
          <div className="doc-section-head">
            <span className="eyebrow">Proof</span>
            <h4>完成证据</h4>
          </div>
          <p>{demo.evidencePrompt}</p>
        </section>

        <section className="doc-section" id="lab-stretch">
          <div className="doc-section-head">
            <span className="eyebrow">Stretch</span>
            <h4>挑战升级</h4>
          </div>
          <p>{demo.stretchChallenge}</p>
        </section>

        <div className="section-block">
          <strong>最近运行记录</strong>
          {runHistory.length === 0 ? (
            <p className="empty-state">还没有运行记录。</p>
          ) : (
            <div className="history-list">
              {runHistory.map((record, index) => (
                <article key={`${record.timestamp}-${index}`} className="mini-card">
                  <strong>{new Date(record.timestamp).toLocaleTimeString("zh-CN")}</strong>
                  <span>输入：{record.input}</span>
                  <pre className="history-output">
                    <code>{formatOutput(record.result)}</code>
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
            <button className="ghost-button" onClick={handleCopyCode}>
              复制代码
            </button>
          </div>
        </div>
        <p className="muted-text">当前文件：{selectedExampleFile}</p>
        <pre className="demo-output code-output">
          <code>{codeLoading ? "正在加载示例代码..." : codeText}</code>
        </pre>
      </div>
    </section>
  );
}
