export default function ProjectMainlinePage({
  flagshipProject,
  projectStages,
  currentStageId,
  onOpenStagePack,
}) {
  const currentStage =
    projectStages.find((stage) => stage.id === currentStageId) || projectStages[0];

  return (
    <section className="project-mainline" id="project-mainline">
      <article className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Project Mainline</span>
            <h2>旗舰项目阶段图</h2>
          </div>
          <p className="muted-text">
            用一个完整 AI 工程项目把最小调用、结构化输出、RAG、Agent、Eval 和上线治理串起来。
          </p>
        </div>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>旗舰项目</strong>
            <span>{flagshipProject.title}</span>
          </div>
          <div className="mini-card">
            <strong>当前阶段</strong>
            <span>{currentStage.title}</span>
          </div>
          <div className="mini-card">
            <strong>本阶段交付物</strong>
            <span>{currentStage.resumeBullet}</span>
          </div>
        </div>

        <div className="project-stage-grid">
          {projectStages.map((stage) => {
            const isCurrent = stage.id === currentStageId;

            return (
              <article
                key={stage.id}
                className={`mini-card project-stage-card ${isCurrent ? "is-active-stage" : ""}`}
              >
                <span className="eyebrow">Stage {stage.order}</span>
                <strong>{stage.title}</strong>
                <p>{stage.summary}</p>
                <div className="section-block">
                  <strong>阶段成果</strong>
                  <span>{stage.resumeBullet}</span>
                </div>
                <div className="tag-row">
                  {stage.jdKeywords.map((keyword) => (
                    <span key={keyword} className="tag">
                      {keyword}
                    </span>
                  ))}
                </div>
                <button
                  className={isCurrent ? "primary-button" : "secondary-button"}
                  onClick={() => onOpenStagePack(stage.id)}
                >
                  {isCurrent ? "进入阶段学习包" : "切换到该阶段"}
                </button>
              </article>
            );
          })}
        </div>
      </article>
    </section>
  );
}
