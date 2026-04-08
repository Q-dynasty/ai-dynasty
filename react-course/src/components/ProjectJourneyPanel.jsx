export default function ProjectJourneyPanel({ projectJourney }) {
  return (
    <section className="card" id="project-journey">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Projects</span>
          <h3>项目闯关</h3>
        </div>
        <p className="muted-text">每一段学习都对应一个可写进简历的项目成果，避免学完却说不出自己做过什么。</p>
      </div>

      <div className="project-grid">
        {projectJourney.map((project) => (
          <article key={project.id} className="mini-card project-card">
            <span className="eyebrow">{project.stage}</span>
            <strong>{project.title}</strong>
            <p>{project.outcome}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
