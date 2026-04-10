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
import DemoLabPanel from "./components/DemoLabPanel";
import StartHerePanel from "./components/StartHerePanel";
import DocsHomePanel from "./components/DocsHomePanel";
import ProductHomePage from "./components/ProductHomePage";
import ProjectMainlinePage from "./components/ProjectMainlinePage";
import StageLearningPackPage from "./components/StageLearningPackPage";
import CareerMapPage from "./components/CareerMapPage";
import LearningHubPage from "./components/LearningHubPage";
import DocLibraryPage from "./components/DocLibraryPage";
import PathDashboard from "./components/PathDashboard";
import CapabilityMap from "./components/CapabilityMap";
import ProjectJourneyPanel from "./components/ProjectJourneyPanel";
import useLocalStorage from "./hooks/useLocalStorage";
import { resolvePublicPath } from "./utils/path";
import { docLibraryTopics, flagshipProject, projectStages } from "./data/productData.mjs";
import { getCurrentStage, getTodayTask, getVisibleStageLessons } from "./utils/product";
import { extractLessonHeadings } from "./utils/lessonDoc.js";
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

const productViews = [
  { id: "home", label: "首页" },
  { id: "project", label: "项目闯关" },
  { id: "stage", label: "阶段学习包" },
  { id: "lab", label: "实验室" },
  { id: "career", label: "求职地图" },
  { id: "hub", label: "学习中枢" },
  { id: "library", label: "文档库" },
];

const defaultProgress = {
  selectedWeekId: weeks[0].id,
  selectedLessonId: weeks[0].lessons[0].id,
  completedLessonIds: [],
  lastVisitedAt: "",
};

const docsSectionsByView = {
  home: [
    { href: "#product-home", label: "今日任务" },
    { href: "#project-journey", label: "项目闯关" },
    { href: "#capability-map", label: "求职能力" },
  ],
  project: [{ href: "#project-journey", label: "项目阶段" }],
  stage: [
    { href: "#start-here", label: "学习起点" },
    { href: "#learning-paths", label: "学习主线" },
    { href: "#lesson-overview", label: "阶段课时" },
    { href: "#demo-lab", label: "阶段实验" },
  ],
  lab: [{ href: "#demo-lab", label: "实验内容" }],
  career: [{ href: "#career-map-page", label: "岗位映射" }],
  hub: [
    { href: "#learning-hub-page", label: "学习中枢" },
    { href: "#homework-editor", label: "作业编辑" },
  ],
  library: [
    { href: "#doc-library-page", label: "知识图谱" },
    { href: "#handbook", label: "讲义阅读" },
  ],
};

export default function App() {
  const [activeView, setActiveView] = useLocalStorage("ai-product-view-v2", "home");
  const [learnerProfileId, setLearnerProfileId] = useLocalStorage(
    "ai-course-learner-profile-v1",
    learnerProfiles[0].id,
  );
  const [selectedPathId, setSelectedPathId] = useLocalStorage(
    "ai-course-selected-path-v1",
    learningPaths[0].id,
  );
  const [selectedStageId, setSelectedStageId] = useLocalStorage(
    "ai-product-selected-stage-v1",
    projectStages[0].id,
  );
  const [progressState, setProgressState] = useLocalStorage("ai-course-progress-v1", defaultProgress);
  const [homeworkSubmissions, setHomeworkSubmissions] = useLocalStorage(
    "ai-course-homework-v1",
    {},
  );
  const [knowledgeBacklog] = useLocalStorage("ai-product-knowledge-backlog-v1", [
    "切块策略为什么会直接影响召回质量",
    "Agent 什么时候该上，什么时候不该上",
    "Eval 失败后应该先查 Prompt、数据还是题集",
  ]);
  const [stageReflections] = useLocalStorage("ai-product-stage-reflections-v1", {});
  const [handbookMarkdown, setHandbookMarkdown] = useState("");
  const [handbookLoading, setHandbookLoading] = useState(false);
  const [handbookError, setHandbookError] = useState("");
  const [answerMarkdown, setAnswerMarkdown] = useState("");
  const [answerLoading, setAnswerLoading] = useState(false);
  const [completedStageIds] = useLocalStorage("ai-product-stage-progress-v1", []);
  const [lessonMarkdown, setLessonMarkdown] = useState("");
  const [lessonMarkdownLoading, setLessonMarkdownLoading] = useState(false);
  const [lessonMarkdownError, setLessonMarkdownError] = useState("");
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

  const lessonDocToc = useMemo(
    () => extractLessonHeadings(lessonMarkdown),
    [lessonMarkdown],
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
  const activeDocsSections = docsSectionsByView[activeView] || docsSectionsByView.home;
  const currentStage = useMemo(
    () => getCurrentStage({ projectStages, completedStageIds }),
    [completedStageIds],
  );
  const todayTask = useMemo(() => getTodayTask({ stage: currentStage }), [currentStage]);
  const selectedStage = useMemo(
    () => projectStages.find((stage) => stage.id === selectedStageId) || currentStage,
    [currentStage, selectedStageId],
  );
  const flatLessons = useMemo(
    () =>
      weeks.flatMap((week) =>
        week.lessons.map((lesson) => ({
          ...lesson,
          weekId: week.id,
        })),
      ),
    [],
  );
  const stageLessonIds = useMemo(
    () => getVisibleStageLessons({ stage: selectedStage }),
    [selectedStage],
  );
  const stageLessons = useMemo(
    () =>
      stageLessonIds
        .map((lessonId) => flatLessons.find((lesson) => lesson.id === lessonId))
        .filter(Boolean),
    [flatLessons, stageLessonIds],
  );
  const defaultStageLessonId = stageLessons[0]?.id || selectedLesson.id;
  const activeStageLessonId = stageLessonIds.includes(selectedLesson.id)
    ? selectedLesson.id
    : defaultStageLessonId;
  const stageWeek = useMemo(
    () => weeks.find((week) => week.lessons.some((lesson) => lesson.id === activeStageLessonId)) || selectedWeek,
    [activeStageLessonId, selectedWeek],
  );
  const stageLesson =
    stageWeek.lessons.find((lesson) => lesson.id === activeStageLessonId) || stageWeek.lessons[0];
  const stageWeekProgress = useMemo(
    () => getWeekCompletion(stageWeek, completedLessonIds),
    [completedLessonIds, stageWeek],
  );
  const stageWeekDemo = demoRegistry[stageWeek.id];
  const panelLesson = activeView === "stage" ? stageLesson : selectedLesson;

  useEffect(() => {
    let cancelled = false;
    setHandbookLoading(true);
    setHandbookError("");

    fetch(resolvePublicPath("handbook/full-course-handbook.md"))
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

    fetch(resolvePublicPath(getWeekAnswerPath(selectedWeek.id)))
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

  useEffect(() => {
    let cancelled = false;
    const docPath = panelLesson.lessonDocPath;

    if (!docPath) {
      setLessonMarkdown("");
      setLessonMarkdownLoading(false);
      setLessonMarkdownError("");
      return () => {
        cancelled = true;
      };
    }

    setLessonMarkdown("");
    setLessonMarkdownLoading(true);
    setLessonMarkdownError("");

    fetch(resolvePublicPath(docPath))
      .then((response) => {
        if (!response.ok) {
          throw new Error("讲义加载失败");
        }
        return response.text();
      })
      .then((text) => {
        if (!cancelled) {
          setLessonMarkdown(text);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLessonMarkdownError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLessonMarkdownLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [panelLesson.lessonDocPath]);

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

  function handleOpenStagePack(stageId = currentStage.id) {
    const nextStage = projectStages.find((stage) => stage.id === stageId) || currentStage;
    const nextLessonId = getVisibleStageLessons({ stage: nextStage })[0];
    const nextWeek = weeks.find((week) => week.lessons.some((lesson) => lesson.id === nextLessonId));

    setSelectedStageId(nextStage.id);
    setProgressState((previous) => ({
      ...previous,
      selectedWeekId: nextWeek?.id || previous.selectedWeekId,
      selectedLessonId: nextLessonId || previous.selectedLessonId,
      lastVisitedAt: new Date().toISOString(),
    }));
    setActiveView("stage");
  }

  function handleOpenStageLesson(lessonId) {
    const nextWeek = weeks.find((week) => week.lessons.some((lesson) => lesson.id === lessonId));

    setProgressState((previous) => ({
      ...previous,
      selectedWeekId: nextWeek?.id || previous.selectedWeekId,
      selectedLessonId: lessonId,
      lastVisitedAt: new Date().toISOString(),
    }));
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
        <DocsHomePanel
          selectedWeek={selectedWeek}
          selectedLesson={selectedLesson}
          recommendation={recommendation}
          overallProgress={overallProgress}
        />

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

        <section className="card" id="course-backbone">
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

        <section className="card week-summary" id="week-focus">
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
          lessonMarkdown={lessonMarkdown}
          lessonMarkdownLoading={lessonMarkdownLoading}
          lessonMarkdownError={lessonMarkdownError}
          lessonDocToc={lessonDocToc}
        />

        {selectedWeekDemo ? <DemoLabPanel week={selectedWeek} demo={selectedWeekDemo} /> : null}
      </>
    );
  }

  function renderHomeView() {
    return (
      <>
        <ProductHomePage
          flagshipProject={flagshipProject}
          currentStage={currentStage}
          todayTask={todayTask}
          nextStep={recommendation}
          overallProgress={overallProgress}
          onOpenProject={() => setActiveView("project")}
          onOpenStagePack={() => setActiveView("stage")}
          onOpenCareerMap={() => setActiveView("career")}
        />

        <section className="progress-grid">
          <article className="card">
            <span className="eyebrow">Current Project</span>
            <h3>{flagshipProject.title}</h3>
            <p>{flagshipProject.summary}</p>
            <div className="meta-grid">
              <div className="mini-card">
                <strong>当前阶段</strong>
                <span>{currentStage.title}</span>
              </div>
              <div className="mini-card">
                <strong>预计耗时</strong>
                <span>{todayTask.estimatedMinutes} 分钟</span>
              </div>
              <div className="mini-card">
                <strong>完成课时</strong>
                <span>
                  {overallProgress.completedCount}/{overallProgress.totalLessons}
                </span>
              </div>
            </div>
          </article>
        </section>

        <ProjectJourneyPanel projectJourney={projectJourney} />
        <CapabilityMap capabilityMap={capabilityCoverage} />
      </>
    );
  }

  function renderProjectView() {
    return (
      <ProjectMainlinePage
        flagshipProject={flagshipProject}
        projectStages={projectStages}
        currentStageId={currentStage.id}
        onOpenStagePack={handleOpenStagePack}
      />
    );
  }

  function renderStageView() {
    return (
      <>
        <StageLearningPackPage
          stage={selectedStage}
          requiredLessons={stageLessons}
          selectedLessonId={stageLesson.id}
          onOpenLesson={handleOpenStageLesson}
        />

        <LessonPanel
          week={stageWeek}
          lesson={stageLesson}
          selectedLessonId={stageLesson.id}
          onSelectLesson={handleLessonSelect}
          isLessonCompleted={isLessonCompleted}
          onToggleLessonComplete={handleToggleLessonComplete}
          weekProgress={stageWeekProgress}
          lessonMarkdown={lessonMarkdown}
          lessonMarkdownLoading={lessonMarkdownLoading}
          lessonMarkdownError={lessonMarkdownError}
          lessonDocToc={lessonDocToc}
        />

        {stageWeekDemo ? <DemoLabPanel week={stageWeek} demo={stageWeekDemo} /> : null}
        <CapabilityMap capabilityMap={capabilityCoverage} />
      </>
    );
  }

  function renderLabView() {
    return selectedWeekDemo ? <DemoLabPanel week={selectedWeek} demo={selectedWeekDemo} /> : null;
  }

  function renderCareerView() {
    return <CareerMapPage currentStage={currentStage} capabilityCoverage={capabilityCoverage} />;
  }

  function renderHomeworkView() {
    return (
      <LearningHubPage
        currentStage={currentStage}
        knowledgeBacklog={knowledgeBacklog}
        reflections={stageReflections}
        overallProgress={overallProgress}
        recentLab={selectedWeekDemo?.title || currentStage.title}
      >
        <HomeworkPanel
          week={selectedWeek}
          submission={currentSubmission}
          onSave={handleSaveHomework}
          answerMarkdown={answerMarkdown}
          answerLoading={answerLoading}
        />
      </LearningHubPage>
    );
  }

  function renderHandbookView() {
    return (
      <DocLibraryPage
        handbookLoading={handbookLoading}
        handbookError={handbookError}
        handbookMarkdown={handbookMarkdown}
        topics={docLibraryTopics}
      />
    );
  }

  return (
    <div className="page">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">AI</div>
          <div>
            <h1>AI 学习产品</h1>
            <p>面向开发者转 AI 的项目制学习平台</p>
          </div>
        </div>

        <div className="view-switcher">
          {productViews.map((view) => (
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
          <span className="eyebrow">Docs Nav</span>
          <strong>页面导航</strong>
          <p>像在线文档一样，先按目录跳转，再进入具体内容阅读。</p>
          <nav className="sidebar-link-list" aria-label="页面导航">
            {activeDocsSections.map((section) => (
              <a key={section.href} className="sidebar-link" href={section.href}>
                {section.label}
              </a>
            ))}
          </nav>
        </div>

        {activeView === "lab" || activeView === "hub" ? (
          <div className="card sidebar-card">
            <WeekList
              title="课程章节"
              weeks={weeks}
              selectedWeekId={selectedWeek.id}
              onChange={handleWeekChange}
              getMeta={(week) => {
                const progress = getWeekCompletion(week, completedLessonIds);
                return `${progress.completedCount}/${progress.totalCount} 完成`;
              }}
            />
          </div>
        ) : null}

        <div className="card sidebar-card">
          <span className="eyebrow">Local Save</span>
          <strong>学习进度自动保存</strong>
          <p>包括已完成课时、最近学习位置、作业草稿与提交记录。</p>
        </div>
      </aside>

      <main className="main">
        {activeView === "home" ? renderHomeView() : null}
        {activeView === "project" ? renderProjectView() : null}
        {activeView === "stage" ? renderStageView() : null}
        {activeView === "lab" ? renderLabView() : null}
        {activeView === "career" ? renderCareerView() : null}
        {activeView === "hub" ? renderHomeworkView() : null}
        {activeView === "library" ? renderHandbookView() : null}
      </main>
    </div>
  );
}
