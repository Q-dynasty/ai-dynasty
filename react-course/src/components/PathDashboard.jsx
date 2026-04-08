import { getPathProgress } from "../utils/course";

export default function PathDashboard({
  learningPaths,
  selectedPathId,
  onSelectPath,
  weeks,
  completedLessonIds,
}) {
  return (
    <section className="card" id="learning-paths">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Paths</span>
          <h3>学习主线</h3>
        </div>
        <p className="muted-text">把课程从“按周浏览”改成“按目标推进”，阅读体验会更像一套可连续跟读的学习文档。</p>
      </div>

      <div className="path-grid">
        {learningPaths.map((path) => {
          const progress = getPathProgress(path, weeks, completedLessonIds);

          return (
            <button
              key={path.id}
              className={`path-card ${selectedPathId === path.id ? "active" : ""}`}
              onClick={() => onSelectPath(path.id)}
            >
              <span className="eyebrow">{path.milestone}</span>
              <strong>{path.title}</strong>
              <span>{path.summary}</span>
              <small>适合人群：{path.audience}</small>
              <small>
                进度：{progress.completedCount}/{progress.totalCount} · {progress.percent}%
              </small>
              <small>关键词：{path.jdKeywords.join(" / ")}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
