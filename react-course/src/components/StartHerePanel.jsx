export default function StartHerePanel({ learnerProfiles, learnerProfileId, onSelectProfile, recommendation }) {
  return (
    <section className="card start-here-panel" id="start-here">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Start Here</span>
          <h2>开始学习</h2>
        </div>
        <p className="muted-text">
          先确定你属于哪类学习者，再决定从哪里读起，这样比直接翻课程目录更不容易迷路。
        </p>
      </div>

      <div className="profile-grid">
        {learnerProfiles.map((profile) => (
          <button
            key={profile.id}
            className={`profile-card ${learnerProfileId === profile.id ? "active" : ""}`}
            onClick={() => onSelectProfile(profile.id)}
          >
            <strong>{profile.label}</strong>
            <span>{profile.summary}</span>
          </button>
        ))}
      </div>

      <div className="hero-shell">
        <article className="mini-card highlight-card">
          <span className="eyebrow">Recommended Path</span>
          <strong>推荐起点：{recommendation.pathTitle}</strong>
          <p>{recommendation.reason}</p>
        </article>
        <article className="mini-card highlight-card">
          <span className="eyebrow">Today</span>
          <strong>今日第一步</strong>
          <p>
            {recommendation.weekLabel} · {recommendation.title}
          </p>
        </article>
      </div>
    </section>
  );
}
