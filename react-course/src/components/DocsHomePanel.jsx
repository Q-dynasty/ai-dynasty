const docsShortcuts = [
  {
    href: "#start-here",
    label: "Start",
    title: "快速开始",
    description: "先确认你的起点，再按推荐顺序开始第一节课。",
  },
  {
    href: "#learning-paths",
    label: "Paths",
    title: "学习路径",
    description: "按目标选择路线，而不是被 12 周内容直接淹没。",
  },
  {
    href: "#capability-map",
    label: "Map",
    title: "能力地图",
    description: "把学习内容映射到 AI 岗位要求，知道自己在补什么。",
    ariaLabel: "岗位能力地图",
  },
  {
    href: "#project-journey",
    label: "Projects",
    title: "项目闯关",
    description: "每完成一段，就沉淀一个能写进简历的成果。",
  },
];

export default function DocsHomePanel({
  selectedWeek,
  selectedLesson,
  recommendation,
  overallProgress,
}) {
  return (
    <section className="card docs-home-panel" id="docs-home">
      <div className="panel-head docs-home-head">
        <div>
          <span className="eyebrow">Docs Home</span>
          <h2>文档首页</h2>
        </div>
        <p className="muted-text">
          把课程站改成真正的在线文档体验：先看到入口、当前阅读位置和关键跳转，再进入具体课时。
        </p>
      </div>

      <div className="docs-home-summary">
        <article className="mini-card highlight-card">
          <span className="eyebrow">Current</span>
          <strong>
            当前阅读：{selectedWeek.label} · {selectedLesson.title}
          </strong>
          <p>你现在在课程正文里，建议先读“为什么学”，再切换解释模式，再去跑实验。</p>
        </article>

        <article className="mini-card highlight-card">
          <span className="eyebrow">Recommended</span>
          <strong>推荐起点：{recommendation.pathTitle}</strong>
          <p>{recommendation.reason}</p>
        </article>

        <article className="mini-card highlight-card">
          <span className="eyebrow">Progress</span>
          <strong>
            学习进度：{overallProgress.completedCount}/{overallProgress.totalLessons}
          </strong>
          <p>当前整体完成度 {overallProgress.percent}%，保持一周一个小闭环，节奏最稳。</p>
        </article>
      </div>

      <div className="docs-shortcut-grid">
        {docsShortcuts.map((shortcut) => (
          <a
            key={shortcut.href}
            className="doc-shortcut"
            href={shortcut.href}
            aria-label={shortcut.ariaLabel || shortcut.title}
          >
            <span className="eyebrow">{shortcut.label}</span>
            <strong>{shortcut.title}</strong>
            <span>{shortcut.description}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
