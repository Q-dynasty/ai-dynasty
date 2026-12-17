import { useState } from "react";
import {
  createBackup,
  parseBackup,
  createDefaultState,
  MAX_BACKUP_BYTES,
} from "../utils/learningState";
import { formatDateTime } from "../utils/course";
import { stages } from "../data/learningCatalog.mjs";

export default function LearningHub({
  state,
  update,
  weeks,
  onOpenLesson,
  onOpenWeek,
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  function exportBackup() {
    const url = URL.createObjectURL(
      new Blob([createBackup(state)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-learning-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("已生成备份下载。请妥善保存，其中包含你的作业和笔记。");
  }
  async function importBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setPending(null);
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error("备份不能超过 16 MB。");
      setPending(parseBackup(await file.text()));
      setMessage("备份校验通过。请核对以下信息后再恢复。");
    } catch (error) {
      setMessage(error.message);
    }
  }
  const bookmarks = weeks.flatMap((w) =>
    w.lessons
      .filter((l) => state.bookmarks.includes(l.id))
      .map((l) => ({ ...l, weekId: w.id, weekLabel: w.label })),
  );
  return (
    <>
      <section className="page-intro">
        <span className="eyebrow">YOUR LEARNING SPACE</span>
        <h2>每一步，都有记录。</h2>
        <p>
          进度、作业和笔记保存在当前浏览器。清除网站数据或换设备前，请先导出备份。
        </p>
      </section>
      <section className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">BACKUP & RESTORE</span>
            <h3>管理学习数据</h3>
          </div>
          <span className="tag">本机记录 · 可导出备份</span>
        </div>
        <div className="action-row">
          <button className="primary-button" onClick={exportBackup}>
            导出学习备份
          </button>
          <label className="secondary-button file-button">
            选择备份文件
            <input
              type="file"
              accept=".json,application/json"
              aria-label="选择备份文件"
              onChange={importBackup}
            />
          </label>
          <button
            className="ghost-button"
            onClick={() => {
              setConfirmReset(true);
              setPending(null);
            }}
          >
            清空学习记录
          </button>
        </div>
        <p role="status">{message}</p>
        {pending && (
          <div className="confirm-box">
            <strong>
              备份包含 {pending.progress.completedLessonIds.length} 个已读课时、
              {Object.keys(pending.homework).length} 份作业和{" "}
              {pending.bookmarks.length} 个收藏。
            </strong>
            <p>恢复会替换当前学习记录。建议先导出当前备份。</p>
            <button
              className="secondary-button"
              onClick={() => {
                update({ ...pending, view: "hub" });
                setPending(null);
                setMessage("学习备份已恢复。");
              }}
            >
              确认替换并恢复
            </button>{" "}
            <button className="ghost-button" onClick={() => setPending(null)}>
              取消恢复
            </button>
          </div>
        )}
        {confirmReset && (
          <div className="confirm-box">
            <p>这会清空本浏览器的课程进度、作业、自测和笔记。请先导出备份。</p>
            <button
              className="secondary-button"
              onClick={() => {
                update({ ...createDefaultState(), view: "hub" });
                setConfirmReset(false);
                setMessage("本地学习记录已清空。");
              }}
            >
              确认清空全部记录
            </button>{" "}
            <button
              className="ghost-button"
              onClick={() => setConfirmReset(false)}
            >
              保留记录
            </button>
          </div>
        )}
      </section>
      <section className="card">
        <span className="eyebrow">PROJECT CHECKPOINTS</span>
        <h3>阶段验收进度</h3>
        <div className="overview-grid">
          {stages.map((stage) => (
            <button
              key={stage.id}
              className="nav-item"
              onClick={() => onOpenWeek(stage.weekIds[0])}
            >
              <strong>
                {stage.number} · {stage.outcome}
              </strong>
              <span>
                自查{" "}
                {
                  stage.criteria.filter((_, i) =>
                    state.checks.includes(`${stage.id}-${i}`),
                  ).length
                }
                /{stage.criteria.length} 项
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="card">
        <span className="eyebrow">NOTES & BLOCKERS</span>
        <h3>把思考留下来</h3>
        <div className="form-grid">
          <label className="field">
            <span>学习笔记与阶段复盘</span>
            <textarea
              rows={7}
              maxLength={20000}
              value={state.notes}
              placeholder="本阶段做了什么？证据是什么？下一步改哪里？"
              onChange={(e) => update((s) => ({ ...s, notes: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>待解决的问题</span>
            <textarea
              rows={7}
              maxLength={20000}
              value={state.blockers}
              placeholder="遇到了什么现象？试过哪些方法？还缺什么信息？"
              onChange={(e) =>
                update((s) => ({ ...s, blockers: e.target.value }))
              }
            />
          </label>
        </div>
        <p className="muted-text">
          输入即更新本地记录。请勿记录 API Key 或其他秘密。
        </p>
      </section>
      <section className="card">
        <h3>收藏的课时</h3>
        {bookmarks.length ? (
          <div className="overview-grid">
            {bookmarks.map((l) => (
              <button
                className="nav-item"
                key={l.id}
                onClick={() => onOpenLesson(l.weekId, l.id)}
              >
                <small>{l.weekLabel}</small>
                <strong>{l.title}</strong>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-state">在课程页点击“收藏本课”，方便下次复习。</p>
        )}
      </section>
      <section className="card">
        <h3>作业与自测记录</h3>
        {Object.keys(state.homework).length ||
        Object.keys(state.quiz).length ? (
          <div className="record-list">
            {weeks
              .filter((w) => state.homework[w.id] || state.quiz[w.id])
              .map((w) => (
                <article className="mini-card" key={w.id}>
                  <strong>
                    {w.label} · {w.title}
                  </strong>
                  <p>
                    作业：
                    {state.homework[w.id]?.status === "submitted"
                      ? "已完成本地提交"
                      : state.homework[w.id]
                        ? "草稿"
                        : "尚无记录"}{" "}
                    · 最近保存：{formatDateTime(state.homework[w.id]?.savedAt)}
                  </p>
                  <p>
                    自测：
                    {state.quiz[w.id] ? "已作答，可在课程页查看解析" : "未完成"}
                  </p>
                  <button
                    className="ghost-button"
                    onClick={() => onOpenWeek(w.id)}
                  >
                    回到本周学习 ↗
                  </button>
                </article>
              ))}
          </div>
        ) : (
          <p className="empty-state">
            完成一次自测或保存作业后，这里会出现记录。
          </p>
        )}
      </section>
    </>
  );
}
