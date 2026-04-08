export default function LearningHubPage({
  currentStage,
  knowledgeBacklog,
  reflections,
  overallProgress,
  recentLab,
  children,
}) {
  return (
    <section className="learning-hub-page" id="learning-hub-page">
      <article className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Hub</span>
            <h2>学习中枢</h2>
          </div>
          <p className="muted-text">
            用一个页面掌握阶段进度、待补知识点、阶段复盘和最近实验，不再把学习过程拆散。
          </p>
        </div>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>阶段进度</strong>
            <span>{overallProgress.percent}%</span>
          </div>
          <div className="mini-card">
            <strong>待补知识点</strong>
            <span>{knowledgeBacklog.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>阶段复盘</strong>
            <span>{reflections[currentStage.id] || "先完成当前阶段，再写一版属于你的复盘。"}</span>
          </div>
          <div className="mini-card">
            <strong>最近实验</strong>
            <span>{recentLab}</span>
          </div>
        </div>
      </article>

      {children}
    </section>
  );
}
