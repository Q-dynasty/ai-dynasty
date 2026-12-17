import { useMemo, useState } from "react";

const explanationModes = [
  { id: "beginner", label: "小白版", title: "通俗理解" },
  { id: "engineering", label: "工程版", title: "系统视角" },
  { id: "interview", label: "面试版", title: "面试表达" },
];

export default function LessonPanel({
  week,
  guide,
  lesson,
  selectedLessonId,
  onSelectLesson,
  isLessonCompleted,
  onToggleLessonComplete,
  weekProgress,
  bookmarked,
  onBookmark,
}) {
  const [activeMode, setActiveMode] = useState("beginner");
  const explanations = useMemo(
    () => ({
      beginner:
        lesson.explanations?.beginner ||
        `${lesson.easy} 先记住它在做什么，再去理解内部机制。`,
      engineering:
        lesson.explanations?.engineering ||
        `${lesson.deep} 从工程上看，这节课的重点是把概念变成可运行、可验证、可接系统的能力。`,
      interview:
        lesson.explanations?.interview ||
        `面试里可以先回答“它解决什么问题”，再讲“如何落地”，最后说明失败边界和你如何验证结果。`,
    }),
    [lesson],
  );
  const activeExplanation = explanations[activeMode];
  const activeTitle =
    explanationModes.find((mode) => mode.id === activeMode)?.title ||
    "通俗理解";
  const prerequisiteRescue =
    lesson.prerequisiteRescue ||
    `如果你现在看不懂，先回到 ${week.label} 的前一节，或者先复习「${lesson.why}」对应的基础概念，再回来继续。`;

  return (
    <section className="lesson-layout">
      <div className="card lesson-list">
        <span className="eyebrow">Lessons</span>
        <h3>本周课时</h3>
        {week.lessons.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${selectedLessonId === item.id ? "active" : ""}`}
            aria-pressed={selectedLessonId === item.id}
            onClick={() => onSelectLesson(item.id)}
          >
            <strong>{item.label}</strong>
            <small>{item.title}</small>
            <span className="nav-meta">
              {isLessonCompleted(item.id) ? "已完成" : "未完成"}
            </span>
          </button>
        ))}
      </div>

      <div className="card lesson-detail">
        <span className="eyebrow">{lesson.type}</span>
        <h3>{lesson.title}</h3>
        <div className="tag-row">
          <span className="tag">{lesson.duration}</span>
          <span className="tag">{week.stage}</span>
          <span className="tag">
            本周进度 {weekProgress.completedCount}/{weekProgress.totalCount}
          </span>
          <span
            className={`tag ${isLessonCompleted(lesson.id) ? "tag-success" : ""}`}
          >
            {isLessonCompleted(lesson.id) ? "本课已完成" : "本课未完成"}
          </span>
        </div>
        <div className="action-row">
          <button
            className="primary-button"
            onClick={() => onToggleLessonComplete(lesson.id)}
          >
            {isLessonCompleted(lesson.id) ? "标记为未完成" : "标记为已完成"}
          </button>
          <button
            className="ghost-button"
            aria-pressed={bookmarked}
            onClick={onBookmark}
          >
            {bookmarked ? "✓ 已收藏本课" : "收藏本课"}
          </button>
        </div>
        <div className="view-switcher lesson-mode-switcher">
          {explanationModes.map((mode) => (
            <button
              key={mode.id}
              className={`view-button ${activeMode === mode.id ? "active" : ""}`}
              aria-pressed={activeMode === mode.id}
              onClick={() => setActiveMode(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <div className="section-block">
          <strong>为什么学</strong>
          <p>{lesson.why}</p>
        </div>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>通俗理解</strong>
            <span>{lesson.easy}</span>
          </div>
          <div className="mini-card">
            <strong>深入理解</strong>
            <span>{lesson.deep}</span>
          </div>
        </div>
        <div className="section-block">
          <strong>{activeTitle}</strong>
          <p>{activeExplanation}</p>
        </div>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>岗位覆盖</strong>
            <span>{lesson.roleCoverage?.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>JD 高频关键词</strong>
            <span>{lesson.jdKeywords?.join(" / ")}</span>
          </div>
        </div>
        <div className="section-block">
          <strong>系统原理 · 本周核心</strong>
          <p>{guide.principle}</p>
        </div>
        <div className="section-block">
          <strong>真实项目案例</strong>
          <p>{guide.case}</p>
        </div>
        <div className="mini-card rescue-card">
          <strong>常见误区</strong>
          <p>{guide.misconception}</p>
        </div>
        <div className="mini-card rescue-card">
          <strong>如果你现在看不懂</strong>
          <span>{prerequisiteRescue}</span>
        </div>
        <div className="section-block">
          <strong>课堂流程</strong>
          <ul>
            {lesson.steps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>课堂演示</strong>
            <span>{lesson.demo}</span>
          </div>
          <div className="mini-card">
            <strong>课后作业</strong>
            <span>{lesson.homework}</span>
          </div>
          <div className="mini-card">
            <strong>学完收获</strong>
            <span>{lesson.result}</span>
          </div>
        </div>
        <div className="section-block">
          <strong>课后练习提示</strong>
          <p>{lesson.homework}</p>
        </div>
        <div className="section-block">
          <strong>完成标准</strong>
          <ul>
            {lesson.completionCriteria?.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
