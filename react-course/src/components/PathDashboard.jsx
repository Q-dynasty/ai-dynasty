import { getPathProgress } from "../utils/course";

export default function PathDashboard({
  learningPaths,
  selectedPathId,
  onSelectPath,
  weeks,
  completedLessonIds,
}) {
  return (
    <section className="card">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Paths</span>
          <h3>学习主线</h3>
        </div>
        <p className="muted-text">
          选择你想达成的目标，首页会推荐这条路线中下一节未完成的课。
        </p>
      </div>

      <div className="path-grid">
        {learningPaths.map((path) => {
          const progress = getPathProgress(path, weeks, completedLessonIds);

          return (
            <button
              aria-pressed={selectedPathId === path.id}
              key={path.id}
              className={`path-card ${selectedPathId === path.id ? "active" : ""}`}
              onClick={() => onSelectPath(path.id)}
            >
              <span className="eyebrow">{path.milestone}</span>
              <strong>{path.title}</strong>
              <span>{path.summary}</span>
              <small>适合人群：{path.audience}</small>
              <small>
                进度：{progress.completedCount}/{progress.totalCount} ·{" "}
                {progress.percent}%
              </small>
              <small>关键词：{path.jdKeywords.join(" / ")}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
