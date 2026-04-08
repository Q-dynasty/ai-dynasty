export default function StageLearningPackPage({
  stage,
  requiredLessons,
  selectedLessonId,
  onOpenLesson,
}) {
  return (
    <section className="stage-learning-pack" id="stage-learning-pack">
      <article className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Stage Pack</span>
            <h2>阶段学习包</h2>
          </div>
          <p className="muted-text">
            先看清这一阶段要交付什么、为什么学、要补哪些能力，再进入具体课时和实验。
          </p>
        </div>

        <p className="stage-pack-summary">{stage.summary}</p>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>本阶段必修课</strong>
            <span>{requiredLessons.length} 节</span>
          </div>
          <div className="mini-card">
            <strong>阶段验收标准</strong>
            <span>{stage.acceptanceCriteria.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>本阶段可写进简历的成果</strong>
            <span>{stage.resumeBullet}</span>
          </div>
        </div>

        <div className="stage-lesson-list">
          {requiredLessons.map((lesson) => (
            <button
              key={lesson.id}
              className={`nav-item ${selectedLessonId === lesson.id ? "active" : ""}`}
              onClick={() => onOpenLesson(lesson.id)}
            >
              <strong>{lesson.label}</strong>
              <small>{lesson.title}</small>
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}
