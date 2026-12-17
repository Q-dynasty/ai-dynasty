import { useMemo, useRef, useState } from "react";
import { weeks, membersOnly } from "#course-edition";
import useCourseContent from "./hooks/useCourseContent";
import {
  capabilityMap,
  learningPaths,
  learnerProfiles,
} from "./data/capabilityData.mjs";
import { demoRegistry } from "./data/demoRegistry.mjs";
import { frontierTopics } from "./data/frontierContent.mjs";
import useLocalStorage from "./hooks/useLocalStorage";
import useTextResource from "./hooks/useTextResource";
import {
  STORAGE_KEY,
  loadLegacyState,
  isLearningState,
  toggleItem,
} from "./utils/learningState";
import {
  flattenLessons,
  getOverallProgress,
  getRecommendedNextStep,
  getWeekCompletion,
  getDefaultSubmission,
  getWeekAnswerPath,
  getCapabilityCoverage,
} from "./utils/course";
import LearningHome from "./components/LearningHome";
import StagePack from "./components/StagePack";
import KnowledgeCheck from "./components/KnowledgeCheck";
import FrontierPanel from "./components/FrontierPanel";
import LearningHub from "./components/LearningHub";
import AccountPanel from "./components/AccountPanel";
import LessonPanel from "./components/LessonPanel";
import HomeworkPanel from "./components/HomeworkPanel";
import DemoLabPanel from "./components/DemoLabPanel";
import MarkdownRenderer from "./components/MarkdownRenderer";
import CapabilityMap from "./components/CapabilityMap";
import CareerLabPanel from "./components/CareerLabPanel";

const navigation = [
  ["home", "学习首页", "⌂"],
  ["course", "课程中心", "▤"],
  ["frontier", "前沿专题", "↗"],
  ["career-lab", "实战练习", "⌘"],
  ["homework", "作业提交", "✎"],
  ["handbook", "在线讲义", "≡"],
  ["hub", "学习记录", "◷"],
];

export default function App() {
  const [state, update, storageError] = useLocalStorage(
    STORAGE_KEY,
    loadLegacyState,
    isLearningState,
  );
  const [query, setQuery] = useState("");
  const mainRef = useRef(null);
  const { progress } = state;
  const selectedWeekMeta = weeks.find((w) => w.id === progress.selectedWeekId);
  const readingCourse = ["course", "homework", "handbook"].includes(state.view);
  const content = useCourseContent(selectedWeekMeta.id, readingCourse);
  const selectedWeek = content.week || selectedWeekMeta;
  const selectedLesson = selectedWeek.lessons.find(
    (l) => l.id === progress.selectedLessonId,
  );
  const overall = getOverallProgress(weeks, progress.completedLessonIds);
  const path = learningPaths.find((p) => p.id === state.pathId);
  const recommendation = getRecommendedNextStep({
    weeks,
    selectedWeek,
    selectedLesson,
    recommendedPath: path,
    completedLessonIds: progress.completedLessonIds,
  });
  const handbook = useTextResource(
    state.view === "handbook" && content.week ? "/handbook/full-course-handbook.md" : null,
  );
  const answer = useTextResource(
    state.view === "homework" && content.week ? getWeekAnswerPath(selectedWeek.id) : null,
  );
  const currentSubmission = useMemo(
    () => ({
      ...getDefaultSubmission(selectedWeek),
      ...(state.homework[selectedWeek.id] || {}),
    }),
    [selectedWeek, state.homework],
  );
  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return [
      ...weeks.flatMap((w) =>
        w.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          detail: `${w.label} · ${l.duration}`,
          searchText: [l.title, l.easy, ...(l.jdKeywords || [])].join(" "),
          weekId: w.id,
          lessonId: l.id,
        })),
      ),
      ...frontierTopics.map((t) => ({
        ...t,
        searchText: `${t.title} ${t.summary}`,
        detail: "前沿专题",
        view: "frontier",
      })),
    ]
      .filter((item) => item.searchText.toLowerCase().includes(term))
      .slice(0, 12);
  }, [query]);

  function navigate(view) {
    update((s) => ({ ...s, view }));
    setQuery("");
    requestAnimationFrame(() => {
      mainRef.current?.focus();
      window.scrollTo?.({ top: 0, behavior: "instant" });
    });
  }
  function openLesson(weekId, lessonId) {
    const week = weeks.find((w) => w.id === weekId);
    if (!week || !week.lessons.some((l) => l.id === lessonId)) return;
    update((s) => ({
      ...s,
      view: "course",
      progress: {
        ...s.progress,
        selectedWeekId: weekId,
        selectedLessonId: lessonId,
        lastVisitedAt: new Date().toISOString(),
      },
    }));
    setQuery("");
    requestAnimationFrame(() => {
      mainRef.current?.focus();
      window.scrollTo?.({ top: 0, behavior: "instant" });
    });
  }
  function openWeek(id) {
    openLesson(id, weeks.find((w) => w.id === id).lessons[0].id);
  }
  function selectWeek(id) {
    const week = weeks.find((w) => w.id === id);
    update((s) => ({
      ...s,
      progress: {
        ...s.progress,
        selectedWeekId: id,
        selectedLessonId: week.lessons[0].id,
        lastVisitedAt: new Date().toISOString(),
      },
    }));
  }
  function saveHomework(submission) {
    update((s) => ({
      ...s,
      homework: {
        ...s.homework,
        [selectedWeek.id]: {
          ...submission,
          savedAt: new Date().toISOString(),
          submittedAt:
            submission.status === "submitted"
              ? s.homework[selectedWeek.id]?.submittedAt ||
                new Date().toISOString()
              : "",
        },
      },
    }));
  }
  function toggleComplete(id) {
    update((s) => ({
      ...s,
      progress: {
        ...s.progress,
        completedLessonIds: toggleItem(s.progress.completedLessonIds, id),
        lastVisitedAt: new Date().toISOString(),
      },
    }));
  }
  const lessons = flattenLessons(weeks);
  const nextLesson =
    lessons[lessons.findIndex((l) => l.id === selectedLesson.id) + 1];

  return (
    <div className="page">
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => navigate("home")}
          aria-label="知行 AI 学院首页"
        >
          <span className="brand-mark">知</span>
          <span>
            <strong>知行 AI</strong>
            <small>从理解，到创造</small>
          </span>
        </button>
        <span className="sidebar-label">学习工作台</span>
        <nav className="main-nav" aria-label="主导航">
          {navigation.map(([id, label, icon]) => (
            <button
              key={id}
              className={`nav-link ${state.view === id ? "active" : ""}`}
              aria-current={state.view === id ? "page" : undefined}
              onClick={() => navigate(id)}
            >
              <span aria-hidden="true">{icon}</span>
              {label}
              {id === "frontier" && <small className="nav-new">NEW</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-progress">
          <div>
            <strong>你的学习旅程</strong>
            <span>{overall.percent}%</span>
          </div>
          <div
            className="progress-bar"
            role="progressbar"
            aria-label="课程整体完成度"
            aria-valuenow={overall.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-fill"
              style={{ width: `${overall.percent}%` }}
            />
          </div>
          <small>
            {overall.completedCount} / {overall.totalLessons} 课时已读完
          </small>
          <button
            className="sidebar-continue"
            onClick={() =>
              openLesson(recommendation.weekId, recommendation.lessonId)
            }
          >
            继续下一步 ↗
          </button>
        </div>
        <div className="sidebar-foot">
          <span className="status-dot" />
          学习记录保存在本机
          <br />
          <button onClick={() => navigate("hub")}>管理与备份 ↗</button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            我的学院 <span>/</span>{" "}
            <strong>{navigation.find((n) => n[0] === state.view)[1]}</strong>
          </div>
          <div className="search-wrap">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="搜索课程和前沿专题"
                placeholder="搜索概念、课程、专题…"
                value={query}
                maxLength={100}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setQuery("");
                }}
              />
            </label>
            {query.trim() && (
              <div className="search-results" aria-label="搜索结果">
                <small aria-live="polite">
                  {searchResults.length
                    ? `找到 ${searchResults.length} 个结果`
                    : "没有找到结果，试试 RAG、工具或上下文。"}
                </small>
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      item.view
                        ? navigate(item.view)
                        : openLesson(item.weekId, item.lessonId)
                    }
                  >
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="avatar" aria-label="本地学习者">
            学
          </span>
        </header>
        <main ref={mainRef} id="main-content" className="main" tabIndex={-1}>
          {storageError && (
            <div className="notice" role="alert">
              {storageError}{" "}
              <button className="ghost-button" onClick={() => navigate("hub")}>
                前往备份
              </button>
            </div>
          )}
          {state.view === "home" && (
            <LearningHome
              state={state}
              update={update}
              weeks={weeks}
              paths={learningPaths}
              profiles={learnerProfiles}
              recommendation={recommendation}
              onOpenLesson={openLesson}
              onOpenWeek={openWeek}
              onView={navigate}
            />
          )}
          {["course", "homework"].includes(state.view) && (
            <section className="week-toolbar">
              <label className="field">
                <span>选择学习周次</span>
                <select
                  value={selectedWeek.id}
                  onChange={(e) => selectWeek(e.target.value)}
                >
                  {weeks.map((w) => (
                    <option value={w.id} key={w.id}>
                      {w.label} · {w.title}（
                      {
                        getWeekCompletion(w, progress.completedLessonIds)
                          .completedCount
                      }
                      /3）
                    </option>
                  ))}
                </select>
              </label>
              <span className="tag">{selectedWeek.stage}</span>
            </section>
          )}
          {membersOnly && readingCourse && !content.week && (
            <section className="card">
              <h2>{content.loading ? "正在加载课程…" : "暂时无法打开课程"}</h2>
              <p role="status">{content.error || "正在读取本周课程。"}</p>
              {!content.loading && (
                <div className="action-row">
                  <button className="primary-button" onClick={() => navigate("hub")}>前往学习记录登录</button>
                  <button className="secondary-button" onClick={content.retry}>重新加载课程</button>
                </div>
              )}
            </section>
          )}
          {state.view === "course" && content.week && (
            <>
              <StagePack
                week={selectedWeek}
                guide={content.guide}
                weeks={weeks}
                state={state}
                update={update}
                onOpenWeek={openWeek}
                onView={navigate}
              />
              <LessonPanel
                week={selectedWeek}
                guide={content.guide}
                lesson={selectedLesson}
                selectedLessonId={selectedLesson.id}
                onSelectLesson={(id) =>
                  update((s) => ({
                    ...s,
                    progress: {
                      ...s.progress,
                      selectedLessonId: id,
                      lastVisitedAt: new Date().toISOString(),
                    },
                  }))
                }
                isLessonCompleted={(id) =>
                  progress.completedLessonIds.includes(id)
                }
                onToggleLessonComplete={toggleComplete}
                weekProgress={getWeekCompletion(
                  selectedWeek,
                  progress.completedLessonIds,
                )}
                bookmarked={state.bookmarks.includes(selectedLesson.id)}
                onBookmark={() =>
                  update((s) => ({
                    ...s,
                    bookmarks: toggleItem(s.bookmarks, selectedLesson.id),
                  }))
                }
              />
              <KnowledgeCheck
                key={`quiz-${selectedWeek.id}`}
                week={selectedWeek}
                guide={content.guide}
                saved={state.quiz[selectedWeek.id]}
                onSave={(answers) =>
                  update((s) => ({
                    ...s,
                    quiz: { ...s.quiz, [selectedWeek.id]: answers },
                  }))
                }
              />
              <DemoLabPanel
                key={`lab-${selectedWeek.id}`}
                week={selectedWeek}
                demo={demoRegistry[selectedWeek.id]}
                runHistory={state.labRuns[selectedWeek.id] || []}
                onSaveRuns={(runs) =>
                  update((s) => ({
                    ...s,
                    labRuns: { ...s.labRuns, [selectedWeek.id]: runs },
                  }))
                }
              />
              <div className="next-step">
                <div>
                  <strong>
                    {nextLesson
                      ? "准备好继续了吗？"
                      : "课程走完了，把成果留下来。"}
                  </strong>
                  <p>
                    {nextLesson
                      ? nextLesson.title
                      : "回顾阶段验收，整理你的毕业作品。"}
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() =>
                    nextLesson
                      ? openLesson(nextLesson.weekId, nextLesson.id)
                      : navigate("hub")
                  }
                >
                  {nextLesson ? "下一课 →" : "查看学习记录 ↗"}
                </button>
              </div>
            </>
          )}
          {state.view === "homework" && content.week && (
            <HomeworkPanel
              key={selectedWeek.id}
              week={selectedWeek}
              submission={currentSubmission}
              onSave={saveHomework}
              answerMarkdown={answer.text}
              answerLoading={answer.loading}
              answerError={answer.error}
              onRetryAnswer={answer.retry}
              storageError={storageError}
            />
          )}
          {state.view === "frontier" && (
            <FrontierPanel
              state={state}
              update={update}
              onOpenWeek={openWeek}
            />
          )}
          {state.view === "career-lab" && <CareerLabPanel />}
          {state.view === "hub" && (
            <>
              <AccountPanel state={state} update={update} />
              <LearningHub
                state={state}
                update={update}
                weeks={weeks}
                onOpenLesson={openLesson}
                onOpenWeek={openWeek}
              />
              <CapabilityMap
                capabilityMap={getCapabilityCoverage(
                  capabilityMap,
                  progress.completedLessonIds,
                )}
              />
            </>
          )}
          {state.view === "handbook" && content.week && (
            <section className="card handbook-page">
              <span className="eyebrow">READ & REVIEW</span>
              <h2>在线讲义</h2>
              <p className="muted-text">
                系统复习 12 周知识。用浏览器查找功能快速定位关键词。
              </p>
              {handbook.loading ? (
                <p role="status">正在加载讲义…</p>
              ) : handbook.error ? (
                <div role="alert">
                  <p>{handbook.error}</p>
                  <button className="secondary-button" onClick={handbook.retry}>
                    重试加载讲义
                  </button>
                </div>
              ) : (
                <MarkdownRenderer
                  markdown={handbook.text}
                  emptyText="讲义内容为空。"
                />
              )}
            </section>
          )}
          <footer className="site-footer">
            <span>知行 AI · 让理解发生，让作品生长。</span>
            <span>本地模拟免费体验 · 学习记录由你掌握</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
