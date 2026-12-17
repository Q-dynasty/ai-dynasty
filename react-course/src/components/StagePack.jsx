import { stages } from "../data/learningCatalog.mjs";
import { toggleItem } from "../utils/learningState";

export default function StagePack({
  week,
  guide,
  weeks,
  state,
  update,
  onOpenWeek,
  onView,
}) {
  const stage = stages.find((s) => s.weekIds.includes(week.id));
  return (
    <section className="card stage-pack">
      <div className="panel-head">
        <div>
          <span className="eyebrow">阶段 {stage.number} / 学习包</span>
          <h2>{stage.title}</h2>
        </div>
        <span className="tag">产出：{stage.outcome}</span>
      </div>
      <p>{week.summary}</p>
      <div className="tag-row">
        {stage.weekIds.map((id) => (
          <button
            key={id}
            className={`view-button ${week.id === id ? "active" : ""}`}
            aria-pressed={week.id === id}
            onClick={() => onOpenWeek(id)}
          >
            {weeks.find((w) => w.id === id).label}
          </button>
        ))}
      </div>
      <div className="pack-columns">
        <div>
          <strong>本周实践任务</strong>
          <p>{guide.exercise}</p>
          <button
            className="secondary-button"
            onClick={() => onView("homework")}
          >
            记录作业与反思 ↗
          </button>
        </div>
        <div>
          <strong>阶段验收 · 自查清单</strong>
          <p className="muted-text">
            完成实际产出后勾选；读完课程与项目验收分别记录。
          </p>
          {stage.criteria.map((criterion, i) => (
            <label className="check-label" key={criterion}>
              <input
                type="checkbox"
                checked={state.checks.includes(`${stage.id}-${i}`)}
                onChange={() =>
                  update((s) => ({
                    ...s,
                    checks: toggleItem(s.checks, `${stage.id}-${i}`),
                  }))
                }
              />
              {criterion}
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
