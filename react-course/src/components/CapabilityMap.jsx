export default function CapabilityMap({ capabilityMap }) {
  return (
    <section className="card">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Capability Map</span>
          <h3>岗位能力地图</h3>
        </div>
        <p className="muted-text">
          按课程主题整理的学习自查地图。读过任一关联课时计为已接触，不代表已经掌握或获得职业认证。
        </p>
      </div>

      <div className="capability-grid">
        {capabilityMap.map((role) => (
          <article key={role.role} className="mini-card capability-card">
            <strong>{role.role}</strong>
            <p>{role.summary}</p>
            <span className="tag">
              已接触 {role.coveredCount}/{role.totalCount} · {role.percent}%
            </span>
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
