import { stages, prepConcepts } from "../data/learningCatalog.mjs";
import { getWeekCompletion } from "../utils/course";
import StartHerePanel from "./StartHerePanel";
import PathDashboard from "./PathDashboard";

export default function LearningHome({
  state,
  update,
  weeks,
  paths,
  profiles,
  recommendation,
  onOpenLesson,
  onOpenWeek,
  onView,
}) {
  const complete = state.progress.completedLessonIds;
  const stage =
    stages.find((s) => s.weekIds.includes(recommendation.weekId)) || stages[0];
  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">LEARN · BUILD · UNDERSTAND</span>
          <h2>
            从第一个问题，
            <br />
            到你的 AI 作品。
          </h2>
          <p>不必一次学会所有概念。先理解一个问题，再亲手完成一个小任务。</p>
          <div className="action-row">
            <button
              className="primary-button"
              onClick={() =>
                onOpenLesson(recommendation.weekId, recommendation.lessonId)
              }
            >
              {complete.length ? "继续学习" : "开始第一课"}{" "}
              <span aria-hidden="true">↗</span>
            </button>
            <button
              className="ghost-button"
              onClick={() =>
                document
                  .getElementById("prep")
                  .scrollIntoView({ behavior: "smooth" })
              }
            >
              零基础先看这里 ↓
            </button>
          </div>
        </div>
        <div className="today-card">
          <span className="eyebrow">你的下一步</span>
          <h3>{recommendation.title}</h3>
          <p>
            {recommendation.weekLabel} · {recommendation.duration}
          </p>
          <div className="today-divider" />
          <small>当前项目产出</small>
          <strong>{stage.outcome}</strong>
          <p>{recommendation.reason}</p>
        </div>
      </section>
      <StartHerePanel
        learnerProfiles={profiles}
        learnerProfileId={state.profileId}
        onSelectProfile={(id) =>
          update((s) => ({
            ...s,
            profileId: id,
            pathId: profiles.find((p) => p.id === id).recommendedPathId,
          }))
        }
        recommendation={recommendation}
      />
      <section className="card" id="prep">
        <div className="panel-head">
          <div>
            <span className="eyebrow">00 / BEFORE YOU START</span>
            <h3>零基础预备站</h3>
          </div>
          <span className="tag">
            {state.prep.length} / 6 已理解 · 约 15 分钟
          </span>
        </div>
        <p className="muted-text">
          无需安装工具或购买
          API。先认识这些词，再到实验室运行一次免费的本地模拟。
        </p>
        <div className="prep-grid">
          {prepConcepts.map(([name, explanation, task]) => (
            <details key={name}>
              <summary>
                {name}
                <span aria-hidden="true">＋</span>
              </summary>
              <p>{explanation}</p>
              <p className="prep-task">试一试：{task}</p>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={state.prep.includes(name)}
                  onChange={() =>
                    update((s) => ({
                      ...s,
                      prep: s.prep.includes(name)
                        ? s.prep.filter((n) => n !== name)
                        : [...s.prep, name],
                    }))
                  }
                />
                我能用自己的话解释它
              </label>
            </details>
          ))}
        </div>
      </section>
      <section className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">BUILD YOUR KNOWLEDGE ASSISTANT</span>
            <h3>一个项目，八次进步</h3>
          </div>
          <span className="tag">12 周 · 36 课 · 12 个实验</span>
        </div>
        <p className="muted-text">
          逐步搭建自己的知识助手。完成课程、动手验证，再按验收项检查成果。
        </p>
        <div className="stage-grid">
          {stages.map((s) => {
            const stageWeeks = weeks.filter((w) => s.weekIds.includes(w.id));
            const count = stageWeeks.reduce(
              (n, w) => n + getWeekCompletion(w, complete).completedCount,
              0,
            );
            const total = stageWeeks.reduce((n, w) => n + w.lessons.length, 0);
            return (
              <button
                key={s.id}
                className={`stage-card ${s.id === stage.id ? "current" : ""}`}
                onClick={() => onOpenWeek(s.weekIds[0])}
              >
                <span className="stage-number">{s.number}</span>
                <small>
                  {count === total
                    ? "课程已读完"
                    : count > 0
                      ? "学习中"
                      : "待探索"}{" "}
                  · {count}/{total}
                </small>
                <strong>{s.title}</strong>
                <span>{s.outcome}</span>
                <span className="stage-link">进入阶段学习包 ↗</span>
              </button>
            );
          })}
        </div>
      </section>
      <PathDashboard
        learningPaths={paths}
        selectedPathId={state.pathId}
        onSelectPath={(id) => update((s) => ({ ...s, pathId: id }))}
        weeks={weeks}
        completedLessonIds={complete}
      />
      <section className="discovery-banner">
        <div>
          <span className="eyebrow">KEEP EXPLORING</span>
          <h3>学完基础，再接近前沿。</h3>
          <p>
            从 MCP、上下文工程到
            Agent。每个专题都附有官方来源和一个可动手的小任务。
          </p>
        </div>
        <div className="action-row">
          <button className="secondary-button" onClick={() => onView("frontier")}>
            探索前沿专题 ↗
          </button>
          <button className="ghost-button" onClick={() => onView("career-lab")}>
            查看实战练习 ↗
          </button>
        </div>
      </section>
    </>
  );
}
