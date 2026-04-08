import CapabilityMap from "./CapabilityMap";

export default function CareerMapPage({ currentStage, capabilityCoverage }) {
  return (
    <section className="career-map-page" id="career-map-page">
      <article className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Career</span>
            <h2>求职地图</h2>
          </div>
          <p className="muted-text">
            把当前阶段产出直接翻译成岗位关键词、简历成果和面试表达，学习时就知道自己在补哪一类能力。
          </p>
        </div>

        <div className="meta-grid">
          <div className="mini-card">
            <strong>当前阶段</strong>
            <span>{currentStage.title}</span>
          </div>
          <div className="mini-card">
            <strong>本阶段 JD 覆盖</strong>
            <span>{currentStage.jdKeywords.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>简历可写成果</strong>
            <span>{currentStage.resumeBullet}</span>
          </div>
          <div className="mini-card">
            <strong>面试表达</strong>
            <span>{currentStage.todayTask.outcome}</span>
          </div>
        </div>
      </article>

      <CapabilityMap capabilityMap={capabilityCoverage} />
    </section>
  );
}
