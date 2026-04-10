import LessonDocHero from "./LessonDocHero.jsx";
import MarkdownRenderer from "./MarkdownRenderer.jsx";

export default function LessonDocContent({
  lesson,
  markdown,
  loading,
  error,
  tocItems,
}) {
  const rendererOptions = {
    getHeadingId: (_text, level, index) => {
      if (level !== 2) {
        return null;
      }
      return tocItems[index]?.id || null;
    },
  };

  return (
    <div className="lesson-doc-content">
      <div className="lesson-doc-reading-note">
        <span className="eyebrow">Doc Reading</span>
        <p className="muted-text">按章节封面、学习收获、正文小节的顺序阅读，会更接近文档式学习体验。</p>
      </div>
      <LessonDocHero
        heroLabel={lesson.heroLabel}
        title={lesson.title}
        heroSummary={lesson.heroSummary}
        readingTime={lesson.readingTime}
        audience={lesson.audience}
        docHighlights={lesson.docHighlights}
      />
      {loading ? <p className="empty-state">正在加载讲义...</p> : null}
      {error ? <p className="empty-state">{error}</p> : null}
      {!loading && !error ? (
        <div className="lesson-doc-prose">
          <MarkdownRenderer
            markdown={markdown}
            emptyText="讲义内容为空。"
            rendererOptions={rendererOptions}
          />
        </div>
      ) : null}
    </div>
  );
}
