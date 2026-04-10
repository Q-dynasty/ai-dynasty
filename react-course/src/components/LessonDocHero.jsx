export default function LessonDocHero({
  heroLabel,
  title,
  heroSummary,
  readingTime,
  audience,
  docHighlights = [],
}) {
  return (
    <header className="lesson-doc-hero">
      <div className="lesson-doc-hero-copy">
        {heroLabel ? <span className="eyebrow">{heroLabel}</span> : null}
        <p className="lesson-doc-title">{title}</p>
        {heroSummary ? <p className="muted-text">{heroSummary}</p> : null}
      </div>
      <div className="tag-row lesson-doc-hero-tags">
        {readingTime ? <span className="tag">预计阅读 {readingTime}</span> : null}
        {audience ? <span className="tag">{audience}</span> : null}
      </div>
      {docHighlights.length > 0 ? (
        <div className="mini-card lesson-doc-highlights">
          <span className="eyebrow">Chapter Guide</span>
          <strong>你将学会什么</strong>
          <ul className="lesson-doc-highlight-list">
            {docHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
