import LessonDocContent from "./LessonDocContent.jsx";
import LessonLegacyContent from "./LessonLegacyContent.jsx";

export default function LessonPanel({
  week,
  lesson,
  selectedLessonId,
  onSelectLesson,
  isLessonCompleted,
  onToggleLessonComplete,
  weekProgress,
  lessonMarkdown,
  lessonMarkdownLoading,
  lessonMarkdownError,
  lessonDocToc,
}) {
  const legacySections = [
    { id: "lesson-why", label: "为什么学" },
    { id: "lesson-real-case", label: "真实案例" },
    { id: "lesson-pitfalls", label: "常见误区" },
    { id: "lesson-project-application", label: "项目应用" },
    { id: "lesson-role-coverage", label: "覆盖岗位" },
    { id: "lesson-interview", label: "面试表达" },
    { id: "lesson-completion", label: "完成标准" },
  ];
  const isDocLesson = Boolean(lesson.lessonDocPath);
  const tocItems = isDocLesson ? lessonDocToc || [] : legacySections;
  const tocNoteTitle = isDocLesson ? "阅读地图" : "阅读建议";
  const tocNoteText = isDocLesson
    ? "先看章节封面和学习收获，再按目录进入正文与代码片段，阅读节奏会更像在线文档。"
    : "按“为什么学 → 解释模式 → 完成标准”的顺序读，新手最容易跟上。";

  return (
    <section className="lesson-layout" id="lesson-overview">
      <nav className="card lesson-list lesson-nav-pane" aria-label={`${week.label} 课时导航`}>
        <span className="eyebrow">Lessons</span>
        <h3>当前章节</h3>
        <p className="muted-text">先选择课时，再按右侧目录顺序阅读，会更接近在线文档的阅读节奏。</p>
        {week.lessons.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${selectedLessonId === item.id ? "active" : ""}`}
            onClick={() => onSelectLesson(item.id)}
          >
            <strong>{item.label}</strong>
            <small>{item.title}</small>
            <span className="nav-meta">
              {isLessonCompleted(item.id) ? "已完成" : "未完成"}
            </span>
          </button>
        ))}
      </nav>

      <article className={`card lesson-detail ${isDocLesson ? "lesson-detail-doc" : ""}`}>
        {isDocLesson ? (
          <div className="lesson-doc-shell">
            <section className="lesson-doc-cover-bar" aria-label="当前章节状态">
              <div className="tag-row lesson-doc-cover-tags">
                <span className="tag">{lesson.duration}</span>
                <span className="tag">{week.stage}</span>
                <span className="tag">
                  本周进度 {weekProgress.completedCount}/{weekProgress.totalCount}
                </span>
                <span className={`tag ${isLessonCompleted(lesson.id) ? "tag-success" : ""}`}>
                  {isLessonCompleted(lesson.id) ? "本课已完成" : "本课未完成"}
                </span>
              </div>
              <div className="action-row lesson-doc-cover-actions">
                <button className="primary-button" onClick={() => onToggleLessonComplete(lesson.id)}>
                  {isLessonCompleted(lesson.id) ? "标记为未完成" : "标记为已完成"}
                </button>
              </div>
            </section>
            <LessonDocContent
              lesson={lesson}
              markdown={lessonMarkdown}
              loading={lessonMarkdownLoading}
              error={lessonMarkdownError}
              tocItems={lessonDocToc || []}
            />
          </div>
        ) : (
          <LessonLegacyContent
            week={week}
            lesson={lesson}
            isLessonCompleted={isLessonCompleted}
            onToggleLessonComplete={onToggleLessonComplete}
            weekProgress={weekProgress}
          />
        )}
      </article>

      <aside className="card lesson-toc">
        <span className="eyebrow">On This Page</span>
        <h3>本页目录</h3>
        <nav className="toc-list" aria-label="本页目录">
          {tocItems.map((section) => (
            <a key={section.id} className="toc-link" href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="mini-card toc-note">
          <strong>{tocNoteTitle}</strong>
          <span>{tocNoteText}</span>
        </div>
      </aside>
    </section>
  );
}
