export default function StartHerePanel({
  learnerProfiles,
  learnerProfileId,
  onSelectProfile,
  recommendation,
}) {
  return (
    <section className="card start-here-panel">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Start Here</span>
          <h2>开始学习</h2>
        </div>
        <p className="muted-text">
          选择最接近你的起点，获得适合自己的学习路线。你可以随时切换。
        </p>
      </div>

      <div className="profile-grid">
        {learnerProfiles.map((profile) => (
          <button
            aria-pressed={learnerProfileId === profile.id}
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
