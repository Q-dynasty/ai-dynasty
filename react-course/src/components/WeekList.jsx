export default function WeekList({ title = "周次导航", weeks, selectedWeekId, onChange, getMeta }) {
  return (
    <nav className="week-list" aria-label={title}>
      <div className="section-title">
        <span className="eyebrow">Weeks</span>
        <h3>{title}</h3>
      </div>
      {weeks.map((week) => (
        <button
          key={week.id}
          className={`nav-item ${selectedWeekId === week.id ? "active" : ""}`}
          onClick={() => onChange(week.id)}
        >
          <strong>{week.label}</strong>
          <small>{week.title}</small>
          {getMeta ? <span className="nav-meta">{getMeta(week)}</span> : null}
        </button>
      ))}
    </nav>
  );
}
