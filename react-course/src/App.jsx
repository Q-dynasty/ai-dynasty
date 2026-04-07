import { useEffect, useMemo, useState } from "react";
import { courseOverview, weeks } from "./data/courseData.mjs";
import {
  capabilityMap,
  learningPaths,
  learnerProfiles,
  projectJourney,
} from "./data/capabilityData.mjs";
import WeekList from "./components/WeekList";
import LessonPanel from "./components/LessonPanel";
import HomeworkPanel from "./components/HomeworkPanel";
import MarkdownRenderer from "./components/MarkdownRenderer";
import DemoLabPanel from "./components/DemoLabPanel";
import StartHerePanel from "./components/StartHerePanel";
import PathDashboard from "./components/PathDashboard";
import CapabilityMap from "./components/CapabilityMap";
import ProjectJourneyPanel from "./components/ProjectJourneyPanel";
import useLocalStorage from "./hooks/useLocalStorage";
import {
  formatDateTime,
  getCapabilityCoverage,
  getDefaultSubmission,
  getOverallProgress,
  getRecommendedNextStep,
  getRecommendedPath,
  getWeekAnswerPath,
  getWeekCompletion,
} from "./utils/course";
import { demoRegistry } from "./data/demoRegistry.mjs";

const courseViews = [
  { id: "course", label: "课程中心" },
  { id: "homework", label: "作业提交" },
  { id: "handbook", label: "在线讲义" },
];

const defaultProgress = {
  selectedWeekId: weeks[0].id,
  selectedLessonId: weeks[0].lessons[0].id,
  completedLessonIds: [],
  lastVisitedAt: "",
};

export default function App() {
  const [activeView, setActiveView] = useLocalStorage("ai-course-view-v1", "course");
  const [learnerProfileId, setLearnerProfileId] = useLocalStorage(
    "ai-course-learner-profile-v1",
    learnerProfiles[0].id,
  );
  const [selectedPathId, setSelectedPathId] = useLocalStorage(
    "ai-course-selected-path-v1",
    learningPaths[0].id,
  );
  const [progressState, setProgressState] = useLocalStorage("ai-course-progress-v1", defaultProgress);
  const [homeworkSubmissions, setHomeworkSubmissions] = useLocalStorage(
    "ai-course-homework-v1",
    {},
  );
  const [handbookMarkdown, setHandbookMarkdown] = useState("");
  const [handbookLoading, setHandbookLoading] = useState(false);
  const [handbookError, setHandbookError] = useState("");
  const [answerMarkdown, setAnswerMarkdown] = useState("");
  const [answerLoading, setAnswerLoading] = useState(false);
  const completedLessonIds = progressState.completedLessonIds || [];

  const selectedWeek = useMemo(
    () => weeks.find((item) => item.id === progressState.selectedWeekId) || weeks[0],
    [progressState.selectedWeekId],
  );

  const selectedLesson = useMemo(
    () =>
      selectedWeek.lessons.find((item) => item.id === progressState.selectedLessonId) ||
      selectedWeek.lessons[0],
    [progressState.selectedLessonId, selectedWeek],
  );

  const overallProgress = useMemo(
    () => getOverallProgress(weeks, completedLessonIds),
    [completedLessonIds],
  );

  const currentWeekProgress = useMemo(
    () => getWeekCompletion(selectedWeek, completedLessonIds),
    [completedLessonIds, selectedWeek],
  );
  const recommendedPath = useMemo(
    () => getRecommendedPath(learnerProfiles, learningPaths, learnerProfileId),
    [learnerProfileId],
  );
  const recommendation = useMemo(
    () =>
      getRecommendedNextStep({
        weeks,
        selectedWeek,
        selectedLesson,
        recommendedPath,
      }),
    [recommendedPath, selectedLesson, selectedWeek],
  );
  const capabilityCoverage = useMemo(
    () => getCapabilityCoverage(capabilityMap, completedLessonIds),
    [completedLessonIds],
  );

  const currentSubmission = useMemo(() => {
    return {
      ...getDefaultSubmission(selectedWeek),
      ...(homeworkSubmissions[selectedWeek.id] || {}),
    };
  }, [homeworkSubmissions, selectedWeek]);

  const selectedWeekDemo = demoRegistry[selectedWeek.id];

  useEffect(() => {
    let cancelled = false;
    setHandbookLoading(true);
    setHandbookError("");

    fetch("/handbook/full-course-handbook.md")
      .then((response) => {
        if (!response.ok) {
          throw new Error("讲义加载失败");
        }
        return response.text();
      })
      .then((text) => {
        if (!cancelled) {
          setHandbookMarkdown(text);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setHandbookError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setHandbookLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setAnswerLoading(true);

    fetch(getWeekAnswerPath(selectedWeek.id))
      .then((response) => {
        if (!response.ok) {
          throw new Error("答案加载失败");
        }
        return response.text();
      })
      .then((text) => {
        if (!cancelled) {
          setAnswerMarkdown(text);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAnswerMarkdown("");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAnswerLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedWeek.id]);

  function handleWeekChange(weekId) {
    const week = weeks.find((item) => item.id === weekId) || weeks[0];

    setProgressState((previous) => ({
      ...previous,
      selectedWeekId: week.id,
      selectedLessonId: week.lessons[0].id,
      lastVisitedAt: new Date().toISOString(),
    }));
  }

  function handleLessonSelect(lessonId) {
    setProgressState((previous) => ({
      ...previous,
      selectedLessonId: lessonId,
      lastVisitedAt: new Date().toISOString(),
    }));
  }

  function handleToggleLessonComplete(lessonId) {
    setProgressState((previous) => {
      const safeCompletedLessonIds = previous.completedLessonIds || [];
      const hasCompleted = safeCompletedLessonIds.includes(lessonId);
      const completedLessonIds = hasCompleted
        ? safeCompletedLessonIds.filter((item) => item !== lessonId)
        : [...safeCompletedLessonIds, lessonId];

      return {
        ...previous,
        completedLessonIds,
        lastVisitedAt: new Date().toISOString(),
      };
    });
  }

  function handleSaveHomework(nextSubmission) {
    setHomeworkSubmissions((previous) => {
      const timestamp = new Date().toISOString();
      return {
        ...previous,
        [selectedWeek.id]: {
          ...getDefaultSubmission(selectedWeek),
          ...previous[selectedWeek.id],
          ...nextSubmission,
          savedAt: timestamp,
          submittedAt:
            nextSubmission.status === "submitted"
              ? previous[selectedWeek.id]?.submittedAt || timestamp
              : previous[selectedWeek.id]?.submittedAt || "",
        },
      };
    });
  }

  function isLessonCompleted(lessonId) {
    return completedLessonIds.includes(lessonId);
  }

  function renderCourseView() {
    return (
      <>
        <StartHerePanel
          learnerProfiles={learnerProfiles}
          learnerProfileId={learnerProfileId}
          onSelectProfile={(nextProfileId) => {
            setLearnerProfileId(nextProfileId);
            const nextPath = getRecommendedPath(learnerProfiles, learningPaths, nextProfileId);
            setSelectedPathId(nextPath.id);
          }}
          recommendation={recommendation}
        />

        <PathDashboard
          learningPaths={learningPaths}
          selectedPathId={selectedPathId}
          onSelectPath={setSelectedPathId}
          weeks={weeks}
          completedLessonIds={completedLessonIds}
        />

        <section className="card">
          <span className="eyebrow">Course Backbone</span>
          <h3>课程全景</h3>
          <p className="muted-text">
            保留原有 12 周课程作为内容骨架，但前台体验改成先给学习路径、再给周次、再给课时和实验。
          </p>
          <div className="overview-grid">
            {courseOverview.map((item) => (
              <article key={item.title} className="mini-card">
                <strong>{item.title}</strong>
                <span>{item.period}</span>
                <p>{item.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="progress-grid">
          <article className="card">
            <span className="eyebrow">Progress</span>
            <h3>学习进度总览</h3>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${overallProgress.percent}%` }} />
            </div>
            <div className="meta-grid">
              <div className="mini-card">
                <strong>整体完成度</strong>
                <span>{overallProgress.percent}%</span>
              </div>
              <div className="mini-card">
                <strong>完成课时</strong>
                <span>
                  {overallProgress.completedCount}/{overallProgress.totalLessons}
                </span>
              </div>
              <div className="mini-card">
                <strong>最近学习</strong>
                <span>{formatDateTime(progressState.lastVisitedAt)}</span>
              </div>
            </div>
          </article>

          <article className="card">
            <span className="eyebrow">Current Week</span>
            <h3>
              {selectedWeek.label} · {selectedWeek.title}
            </h3>
            <p>{selectedWeek.summary}</p>
            <div className="meta-grid">
              <div className="mini-card">
                <strong>本周进度</strong>
                <span>{currentWeekProgress.percent}%</span>
              </div>
              <div className="mini-card">
                <strong>当前课时</strong>
                <span>{selectedLesson.title}</span>
              </div>
            </div>
          </article>
        </section>

        <CapabilityMap capabilityMap={capabilityCoverage} />
        <ProjectJourneyPanel projectJourney={projectJourney} />

        <section className="card week-summary">
          <span className="eyebrow">{selectedWeek.stage}</span>
          <h3>
            {selectedWeek.label} · {selectedWeek.title}
          </h3>
          <p>{selectedWeek.summary}</p>
          <div className="meta-grid">
            <div className="mini-card">
              <strong>本周产出</strong>
              <span>{selectedWeek.output}</span>
            </div>
            <div className="mini-card">
              <strong>学习心法</strong>
              <span>{selectedWeek.mindset}</span>
            </div>
          </div>
          <ul className="goal-list">
            {selectedWeek.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </section>

        <LessonPanel
          week={selectedWeek}
          lesson={selectedLesson}
          selectedLessonId={selectedLesson.id}
          onSelectLesson={handleLessonSelect}
          isLessonCompleted={isLessonCompleted}
          onToggleLessonComplete={handleToggleLessonComplete}
          weekProgress={currentWeekProgress}
        />

        {selectedWeekDemo ? <DemoLabPanel week={selectedWeek} demo={selectedWeekDemo} /> : null}
      </>
    );
  }

  function renderHomeworkView() {
    return (
      <HomeworkPanel
        week={selectedWeek}
        submission={currentSubmission}
        onSave={handleSaveHomework}
        answerMarkdown={answerMarkdown}
        answerLoading={answerLoading}
      />
    );
  }

  function renderHandbookView() {
    return (
      <section className="card handbook-page">
        <div className="handbook-head">
          <div>
            <span className="eyebrow">Handbook</span>
            <h3>Markdown 讲义在线阅读</h3>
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
      </section>
    );
  }

  return (
    <div className="page">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">AI</div>
          <div>
            <h1>AI 课程站</h1>
            <p>支持进度保存、作业提交和在线讲义阅读</p>
          </div>
        </div>

        <div className="view-switcher">
          {courseViews.map((view) => (
            <button
              key={view.id}
              className={`view-button ${activeView === view.id ? "active" : ""}`}
              onClick={() => setActiveView(view.id)}
            >
              {view.label}
            </button>
          ))}
        </div>

        <div className="card sidebar-card">
          <span className="eyebrow">Local Save</span>
          <strong>数据自动保存在当前浏览器</strong>
          <p>包括已完成课时、最近学习位置、作业草稿与提交记录。</p>
        </div>

        <WeekList
          title="课程周次"
          weeks={weeks}
          selectedWeekId={selectedWeek.id}
          onChange={handleWeekChange}
          getMeta={(week) => {
            const progress = getWeekCompletion(week, completedLessonIds);
            return `${progress.completedCount}/${progress.totalCount} 完成`;
          }}
        />
      </aside>

      <main className="main">
        {activeView === "course" ? renderCourseView() : null}
        {activeView === "homework" ? renderHomeworkView() : null}
        {activeView === "handbook" ? renderHandbookView() : null}
      </main>
    </div>
  );
}
