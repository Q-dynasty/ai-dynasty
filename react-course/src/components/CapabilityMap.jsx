export default function CapabilityMap({ capabilityMap }) {
  return (
    <section className="card" id="capability-map">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Capability Map</span>
          <h3>岗位能力地图</h3>
        </div>
        <p className="muted-text">把课程内容直接映射到 AI 技术岗常见能力项，学习时就知道自己在补什么能力。</p>
      </div>

      <div className="capability-grid">
        {capabilityMap.map((role) => (
          <article key={role.role} className="mini-card capability-card">
            <strong>{role.role}</strong>
            <p>{role.summary}</p>
            <span className="tag">
              已覆盖 {role.coveredCount}/{role.totalCount} · {role.percent}%
            </span>
            <div className="section-block capability-signal-block">
              <strong>JD 关注点</strong>
              <span>{role.jdFocus?.join(" / ")}</span>
            </div>
            <div className="section-block capability-signal-block">
              <strong>简历信号</strong>
              <span>{role.resumeSignals?.join(" / ")}</span>
            </div>
            <div className="section-block capability-signal-block">
              <strong>面试信号</strong>
              <span>{role.interviewSignals?.join(" / ")}</span>
            </div>
            <ul className="tag-list">
              {role.capabilities.map((capability) => (
                <li key={capability.title}>{capability.title}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
