import { useMemo, useState } from "react";

const explanationModes = [
  { id: "beginner", label: "小白版", title: "通俗理解" },
  { id: "engineering", label: "工程版", title: "系统视角" },
  { id: "interview", label: "面试版", title: "面试表达" },
];

export default function LessonPanel({
  week,
  lesson,
  selectedLessonId,
  onSelectLesson,
  isLessonCompleted,
  onToggleLessonComplete,
  weekProgress,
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
        `面试里可以先回答“它解决什么问题”，再讲“如何落地”，最后补一句“常见风险是 ${lesson.result}”。`,
    }),
    [lesson],
  );
  const activeExplanation = explanations[activeMode];
  const activeTitle = explanationModes.find((mode) => mode.id === activeMode)?.title || "通俗理解";
  const prerequisiteRescue =
    lesson.prerequisiteRescue ||
    `如果你现在看不懂，先回到 ${week.label} 的前一节，或者先复习「${lesson.why}」对应的基础概念，再回来继续。`;
  const lessonSections = [
    { id: "lesson-why", label: "为什么学" },
    { id: "lesson-real-case", label: "真实案例" },
    { id: "lesson-pitfalls", label: "常见误区" },
    { id: "lesson-project-application", label: "项目应用" },
    { id: "lesson-role-coverage", label: "岗位覆盖" },
    { id: "lesson-interview", label: "面试表达" },
    { id: "lesson-completion", label: "完成标准" },
  ];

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

      <article className="card lesson-detail">
        <div className="lesson-header">
          <div>
            <span className="eyebrow">{lesson.type}</span>
            <h3>{lesson.title}</h3>
            <p className="muted-text">{lesson.easy}</p>
          </div>
          <div className="mini-card lesson-status-card">
            <strong>本周进度</strong>
            <span>
              {weekProgress.completedCount}/{weekProgress.totalCount} 已完成
            </span>
          </div>
        </div>
        <div className="tag-row">
          <span className="tag">{lesson.duration}</span>
          <span className="tag">{week.stage}</span>
          <span className="tag">
            本周进度 {weekProgress.completedCount}/{weekProgress.totalCount}
          </span>
          <span className={`tag ${isLessonCompleted(lesson.id) ? "tag-success" : ""}`}>
            {isLessonCompleted(lesson.id) ? "本课已完成" : "本课未完成"}
          </span>
        </div>
        <div className="action-row">
          <button className="primary-button" onClick={() => onToggleLessonComplete(lesson.id)}>
            {isLessonCompleted(lesson.id) ? "标记为未完成" : "标记为已完成"}
          </button>
        </div>
        <section className="lesson-mode-panel">
          <div className="view-switcher lesson-mode-switcher">
            {explanationModes.map((mode) => (
              <button
                key={mode.id}
                className={`view-button ${activeMode === mode.id ? "active" : ""}`}
                onClick={() => setActiveMode(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <p className="muted-text">
            同一节课支持 3 种阅读方式：先用小白版建立直觉，再用工程版补系统理解，最后用面试版整理表达。
          </p>
        </section>

        <section className="doc-section" id="lesson-why">
          <div className="doc-section-head">
            <span className="eyebrow">Why</span>
            <h4>为什么学</h4>
          </div>
          <p>{lesson.why}</p>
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
        </section>

        <section className="doc-section" id="lesson-explanation">
          <div className="doc-section-head">
            <span className="eyebrow">Explain</span>
            <h4>{activeTitle}</h4>
          </div>
          <p>{activeExplanation}</p>
          <div className="mini-card rescue-card">
            <strong>如果你现在看不懂</strong>
            <span>{prerequisiteRescue}</span>
          </div>
        </section>

        <section className="doc-section" id="lesson-real-case">
          <div className="doc-section-head">
            <span className="eyebrow">Case</span>
            <h4>真实案例</h4>
          </div>
          <p>{lesson.realCase}</p>
        </section>

        <section className="doc-section" id="lesson-pitfalls">
          <div className="doc-section-head">
            <span className="eyebrow">Pitfalls</span>
            <h4>常见误区</h4>
          </div>
          <ul>
            {(lesson.pitfalls || lesson.commonPitfalls || []).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="doc-section" id="lesson-project-application">
          <div className="doc-section-head">
            <span className="eyebrow">Project</span>
            <h4>放到当前项目里怎么用</h4>
          </div>
          <p>{lesson.projectApplication}</p>
        </section>

        <section className="doc-section" id="lesson-role-coverage">
          <div className="doc-section-head">
            <span className="eyebrow">Jobs</span>
            <h4>覆盖岗位</h4>
          </div>
          <div className="meta-grid">
            <div className="mini-card">
              <strong>目标岗位</strong>
              <span>{lesson.roleCoverage?.join(" / ")}</span>
            </div>
            <div className="mini-card">
              <strong>JD 高频关键词</strong>
              <span>{lesson.jdKeywords?.join(" / ")}</span>
            </div>
          </div>
        </section>

        <section className="doc-section" id="lesson-flow">
          <div className="doc-section-head">
            <span className="eyebrow">Flow</span>
            <h4>课堂流程</h4>
          </div>
          <ul>
            {lesson.steps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="doc-section" id="lesson-practice">
          <div className="doc-section-head">
            <span className="eyebrow">Practice</span>
            <h4>练习与产出</h4>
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
          <p>{lesson.homework}</p>
        </section>

        <section className="doc-section" id="lesson-interview">
          <div className="doc-section-head">
            <span className="eyebrow">Interview</span>
            <h4>面试怎么说</h4>
          </div>
          <p>{lesson.interviewAnswer}</p>
        </section>

        <section className="doc-section" id="lesson-completion">
          <div className="doc-section-head">
            <span className="eyebrow">Done</span>
            <h4>完成标准</h4>
          </div>
          <ul>
            {lesson.completionCriteria?.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </article>

      <aside className="card lesson-toc">
        <span className="eyebrow">On This Page</span>
        <h3>本页目录</h3>
        <nav className="toc-list" aria-label="本页目录">
          {lessonSections.map((section) => (
            <a key={section.id} className="toc-link" href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="mini-card toc-note">
          <strong>阅读建议</strong>
          <span>按“为什么学 → 解释模式 → 完成标准”的顺序读，新手最容易跟上。</span>
        </div>
      </aside>
    </section>
  );
}
