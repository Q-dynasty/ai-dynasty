import { useEffect, useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer";
import { formatDateTime } from "../utils/course";

export default function HomeworkPanel({
  week,
  submission,
  onSave,
  answerMarkdown,
  answerLoading,
}) {
  const [formState, setFormState] = useState(submission);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setFormState(submission);
  }, [submission, week.id]);

  function updateField(field, value) {
    setFormState((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSave(status) {
    onSave({
      ...formState,
      status,
    });
  }

  return (
    <section className="homework-layout">
      <div className="card homework-card" id="homework-editor">
        <span className="eyebrow">Homework</span>
        <h3>
          {week.label} · {week.title}
        </h3>
        <p className="muted-text">
          不只是交作业，而是把本周学习沉淀成可复盘、可验收、可展示给面试官的阶段成果。
        </p>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>当前状态</strong>
            <span>{formState.status === "submitted" ? "已提交" : "草稿中"}</span>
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
          <strong>阶段作业清单</strong>
          <ul className="goal-list">
            {week.lessons.map((lesson) => (
              <li key={lesson.id}>
                {lesson.label}：{lesson.homework}
              </li>
            ))}
          </ul>
        </div>

        <div className="section-block">
          <strong>提交前自检</strong>
          <ul className="goal-list">
            <li>你是否能解释本周产出为什么和真实项目有关。</li>
            <li>你是否保留了实验截图、代码路径和关键输出。</li>
            <li>你是否能用 3 句话说清楚自己这周真正学会了什么。</li>
          </ul>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>学习者姓名</span>
            <input
              value={formState.learnerName}
              onChange={(event) => updateField("learnerName", event.target.value)}
              placeholder="例如：张三"
            />
          </label>

          <label className="field">
            <span>提交标题</span>
            <input
              value={formState.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="例如：第 1 周作业提交"
            />
          </label>

          <label className="field field-full">
            <span>作业总结</span>
            <textarea
              rows={4}
              value={formState.summary}
              onChange={(event) => updateField("summary", event.target.value)}
              placeholder="你本周完成了什么、学会了什么"
            />
          </label>

          <label className="field">
            <span>代码路径 / 仓库地址</span>
            <input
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
              rows={5}
              value={formState.reflection}
              onChange={(event) => updateField("reflection", event.target.value)}
              placeholder="你最有收获的点、最模糊的点、还想追问的问题"
            />
          </label>

          <label className="field field-full">
            <span>遇到的困难</span>
            <textarea
              rows={4}
              value={formState.blockers}
              onChange={(event) => updateField("blockers", event.target.value)}
              placeholder="卡在哪里、你怎么排查、还希望得到什么帮助"
            />
          </label>
        </div>

        <div className="action-row">
          <button className="primary-button" onClick={() => handleSave("draft")}>
            保存草稿
          </button>
          <button className="secondary-button" onClick={() => handleSave("submitted")}>
            提交作业
          </button>
          <button className="ghost-button" onClick={() => setShowAnswer((value) => !value)}>
            {showAnswer ? "收起参考答案" : "查看参考答案"}
          </button>
        </div>
      </div>

      <div className="card answer-card" id="homework-answer">
        <span className="eyebrow">Answer Key</span>
        <h3>作业答案参考</h3>
        {showAnswer ? (
          answerLoading ? (
            <p className="empty-state">正在加载参考答案...</p>
          ) : (
            <MarkdownRenderer markdown={answerMarkdown} emptyText="暂未找到本周答案。" />
          )
        ) : (
          <p className="empty-state">点击“查看参考答案”后，这里会展示本周参考思路。</p>
        )}
      </div>
    </section>
  );
}
