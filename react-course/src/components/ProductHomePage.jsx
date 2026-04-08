export default function ProductHomePage({
  flagshipProject,
  currentStage,
  todayTask,
  nextStep,
  overallProgress,
  onOpenProject,
  onOpenStagePack,
  onOpenCareerMap,
}) {
  return (
    <section className="product-home">
      <article className="card product-hero">
        <span className="eyebrow">Today</span>
        <h2>今天先做什么</h2>
        <p className="product-hero-title">{todayTask.title}</p>
        <p className="muted-text">{todayTask.outcome}</p>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>当前旗舰项目</strong>
            <span>{flagshipProject.title}</span>
          </div>
          <div className="mini-card">
            <strong>当前阶段</strong>
            <span>{currentStage.title}</span>
          </div>
          <div className="mini-card">
            <strong>下一步推荐</strong>
            <span>{nextStep.title}</span>
          </div>
          <div className="mini-card">
            <strong>整体进度</strong>
            <span>{overallProgress.percent}%</span>
          </div>
        </div>

        <div className="action-row">
          <button className="primary-button" onClick={onOpenStagePack}>
            打开阶段学习包
          </button>
          <button className="secondary-button" onClick={onOpenProject}>
            查看项目闯关
          </button>
          <button className="ghost-button" onClick={onOpenCareerMap}>
            查看求职地图
          </button>
        </div>
      </article>
    </section>
  );
}
