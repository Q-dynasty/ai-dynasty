import MarkdownRenderer from "./MarkdownRenderer";

export default function DocLibraryPage({
  handbookLoading,
  handbookError,
  handbookMarkdown,
  topics,
}) {
  return (
    <section className="doc-library-page" id="doc-library-page">
      <article className="card">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Library</span>
            <h2>知识图谱与文档库</h2>
          </div>
          <p className="muted-text">
            先按主题找到自己要补的知识，再进入完整讲义阅读，形成“目录导航 + 在线文档”的正式体验。
          </p>
        </div>

        <nav className="sidebar-link-list" aria-label="主题导航">
          {topics.map((topic) => (
            <a key={topic.id} className="sidebar-link" href={`#topic-${topic.id}`}>
              {topic.label}
            </a>
          ))}
        </nav>

        <div className="project-stage-grid">
          {topics.map((topic) => (
            <article key={topic.id} id={`topic-${topic.id}`} className="mini-card project-stage-card">
              <strong>{topic.label}</strong>
              <p>{topic.summary}</p>
            </article>
          ))}
        </div>
      </article>

      <article className="card doc-library-reading" id="handbook">
        <div className="handbook-head">
          <div>
            <span className="eyebrow">Reading</span>
            <h3>在线讲义阅读</h3>
          </div>
          <div className="tag-row">
            <span className="tag">来源：public/handbook/full-course-handbook.md</span>
          </div>
        </div>
        {handbookLoading ? <p className="empty-state">正在加载讲义...</p> : null}
        {handbookError ? <p className="empty-state">{handbookError}</p> : null}
        {!handbookLoading && !handbookError ? (
          <MarkdownRenderer markdown={handbookMarkdown} emptyText="讲义内容为空。" />
        ) : null}
      </article>
    </section>
  );
}
