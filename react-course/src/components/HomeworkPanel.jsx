import { useEffect, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { formatDateTime } from "../utils/course";

export default function HomeworkPanel({
  week,
  submission,
  onSave,
  answerMarkdown,
  answerLoading,
  answerError,
  onRetryAnswer,
  storageError,
}) {
  const [formState, setFormState] = useState(submission);
  const [message, setMessage] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setFormState(submission);
  }, [submission, week.id]);

  function updateField(field, value) {
    const next = { ...formState, [field]: value, status: "draft" };
    setFormState(next);
    onSave(next);
    setMessage("草稿已更新。");
  }

  function handleSave(status) {
    if (
      status === "submitted" &&
      (!formState.title.trim() || !formState.summary.trim())
    ) {
      setMessage("请填写提交标题和作业总结，再提交作业。");
      return;
    }
    onSave({ ...formState, status });
    setMessage(
      status === "submitted" ? "已完成本地提交，可继续编辑。" : "草稿已更新。",
    );
  }

  return (
    <section className="homework-layout">
      <div className="card homework-card">
        <span className="eyebrow">Homework</span>
        <h3>
          {week.label} · {week.title}
        </h3>
        <p className="muted-text">
          完成练习后记录你的理解和代码路径。输入时自动更新本地草稿；提交仅标记本地完成状态，不会发送给老师。
        </p>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>当前状态</strong>
            <span>
              {formState.status === "submitted" ? "已提交" : "草稿中"}
            </span>
          </div>
          <div className="mini-card">
            <strong>最近保存</strong>
            <span>{formatDateTime(formState.savedAt)}</span>
          </div>
          <div className="mini-card">
            <strong>提交时间</strong>
            <span>{formatDateTime(formState.submittedAt)}</span>
          </div>
        </div>

        <div className="section-block">
          <strong>本周课后作业</strong>
          <ul className="goal-list">
            {week.lessons.map((lesson) => (
              <li key={lesson.id}>
                {lesson.label}：{lesson.homework}
              </li>
            ))}
          </ul>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>学习者昵称（选填）</span>
            <input
              maxLength={2000}
              value={formState.learnerName}
              onChange={(event) =>
                updateField("learnerName", event.target.value)
              }
              placeholder="例如：张三"
            />
          </label>

          <label className="field">
            <span>提交标题</span>
            <input
              maxLength={2000}
              value={formState.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="例如：第 1 周作业提交"
            />
          </label>

          <label className="field field-full">
            <span>作业总结</span>
            <textarea
              maxLength={20000}
              rows={4}
              value={formState.summary}
              onChange={(event) => updateField("summary", event.target.value)}
              placeholder="你本周完成了什么、学会了什么"
            />
          </label>

          <label className="field">
            <span>代码路径 / 仓库地址</span>
            <input
              maxLength={2000}
              value={formState.codePath}
              onChange={(event) => updateField("codePath", event.target.value)}
              placeholder="例如：examples/week-01/hello-llm.mjs"
            />
          </label>

          <label className="field">
            <span>自评分数（1-5）</span>
            <select
              value={formState.selfScore}
              onChange={(event) => updateField("selfScore", event.target.value)}
            >
              <option value="1">1 - 只看懂一部分</option>
              <option value="2">2 - 勉强能跟着做</option>
              <option value="3">3 - 能独立完成基本要求</option>
              <option value="4">4 - 能解释原理并做小改造</option>
              <option value="5">5 - 能举一反三并迁移到真实项目</option>
            </select>
          </label>

          <label className="field field-full">
            <span>学习反思</span>
            <textarea
              maxLength={20000}
              rows={5}
              value={formState.reflection}
              onChange={(event) =>
                updateField("reflection", event.target.value)
              }
              placeholder="你最有收获的点、最模糊的点、还想追问的问题"
            />
          </label>

          <label className="field field-full">
            <span>遇到的困难</span>
            <textarea
              maxLength={20000}
              rows={4}
              value={formState.blockers}
              onChange={(event) => updateField("blockers", event.target.value)}
              placeholder="卡在哪里、你怎么排查、还希望得到什么帮助"
            />
          </label>
        </div>

        <p role="status">{storageError || message}</p>
        <div className="action-row">
          <button
            className="primary-button"
            onClick={() => handleSave("draft")}
          >
            保存草稿
          </button>
          <button
            className="secondary-button"
            onClick={() => handleSave("submitted")}
          >
            提交作业
          </button>
          <button
            className="ghost-button"
            onClick={() => setShowAnswer((value) => !value)}
          >
            {showAnswer ? "收起参考答案" : "查看参考答案"}
          </button>
        </div>
      </div>

      <div className="card answer-card">
        <span className="eyebrow">Answer Key</span>
        <h3>作业答案参考</h3>
        {showAnswer ? (
          answerError ? (
            <div role="alert">
              <p>{answerError}</p>
              <button className="secondary-button" onClick={onRetryAnswer}>
                重试加载答案
              </button>
            </div>
          ) : answerLoading ? (
            <p className="empty-state">正在加载参考答案...</p>
          ) : (
            <MarkdownRenderer
              markdown={answerMarkdown}
              emptyText="暂未找到本周答案。"
            />
          )
        ) : (
          <p className="empty-state">
            点击“查看参考答案”后，这里会展示本周参考思路。
          </p>
        )}
      </div>
    </section>
  );
}
