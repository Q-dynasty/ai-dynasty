# Student AI Learning Product Rollout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform `react-course/` from a docs-oriented course site into a formal student-facing AI engineering learning product with a project-driven home page, project mainline, stage learning packs, career map, learning hub, and richer lesson/lab depth.

**Architecture:** Keep the app client-only on Vite + React, but replace the current week-first shell with a product-first shell driven by static product metadata and derived selectors. Reuse the existing lesson, homework, lab, and markdown infrastructure where it still serves the new IA, but move those surfaces under project stages and stage packs instead of exposing them as the primary top-level experience.

**Tech Stack:** React 18, Vite 5, Vitest, Testing Library, localStorage, CSS

---

## Scope Check

The approved spec spans several product surfaces, but they are all slices of the same client-side React app and share one navigation shell, one static data layer, and one progress model. This plan therefore keeps the work in one phased rollout document rather than splitting it into unrelated subsystem plans.

## File Structure

### Create

- `react-course/src/data/productData.mjs`
  - Flagship project definition, stage metadata, stage learning pack copy, learning hub cards, and doc-library topic map.
- `react-course/src/utils/product.js`
  - Derived selectors for current stage, today task, stage pack summary, career snapshot, and learning hub status.
- `react-course/src/utils/product.test.js`
  - Deterministic tests for the new product selectors.
- `react-course/src/components/ProductHomePage.jsx`
  - Product-first home dashboard with today task, current project, stage progress, and next-step surfaces.
- `react-course/src/components/ProjectMainlinePage.jsx`
  - Stage map for the flagship project with stage cards, deliverables, and learning-pack entry points.
- `react-course/src/components/StageLearningPackPage.jsx`
  - Primary teaching surface for one project stage; composes stage summary, required lessons, lab entry, assignment, acceptance criteria, and job mapping.
- `react-course/src/components/CareerMapPage.jsx`
  - Job-coverage view showing stage outcomes, JD keywords, resume bullets, and interview framing.
- `react-course/src/components/LearningHubPage.jsx`
  - Student operations center for progress, blockers, saved knowledge points, reflections, and recent work.
- `react-course/src/components/DocLibraryPage.jsx`
  - Secondary library page for knowledge graph topics and handbook reading.

### Modify

- `react-course/src/App.jsx`
  - Replace course/homework/handbook top-level views with the product shell and wire the new data, state, and pages together.
- `react-course/src/App.test.jsx`
  - Replace docs-shell assertions with formal product UI coverage.
- `react-course/src/data/courseData.mjs`
  - Add richer lesson fields required by the new lesson depth model.
- `react-course/src/data/capabilityData.mjs`
  - Align role coverage and resume outcomes with stage-level career mapping.
- `react-course/src/data/demoRegistry.mjs`
  - Extend lab records with expected output, troubleshooting, evidence prompts, and stretch tasks.
- `react-course/src/components/LessonPanel.jsx`
  - Add the richer lesson sections and stage-context framing.
- `react-course/src/components/DemoLabPanel.jsx`
  - Render formal lab outputs, troubleshooting, and completion evidence.
- `react-course/src/components/HomeworkPanel.jsx`
  - Reframe homework into stage assignment + reflection + deliverable.
- `react-course/src/components/CapabilityMap.jsx`
  - Reuse as a lower-level grid inside the new career page instead of a standalone home feature.
- `react-course/src/styles.css`
  - Replace the current docs-oriented layout with the formal product shell styles.
- `react-course/README.md`
  - Update product description, local dev guidance, and GitHub Pages deployment notes to reflect the new IA.

## Task 1: Add Product Data and Derived Selectors

**Files:**
- Create: `react-course/src/data/productData.mjs`
- Create: `react-course/src/utils/product.js`
- Create: `react-course/src/utils/product.test.js`

- [ ] **Step 1: Write the failing test**

```js
import { describe, expect, test } from "vitest";
import { projectStages } from "../data/productData.mjs";
import {
  getCareerSnapshot,
  getCurrentStage,
  getTodayTask,
  getVisibleStageLessons,
} from "./product";

describe("product selectors", () => {
  test("returns the first incomplete stage and its today task", () => {
    const currentStage = getCurrentStage({
      projectStages,
      completedStageIds: ["stage-foundation", "stage-structured-output"],
    });

    expect(currentStage.id).toBe("stage-rag");

    const todayTask = getTodayTask({ stage: currentStage });
    expect(todayTask.title).toBe("完成可引用回答");
    expect(todayTask.estimatedMinutes).toBe(45);
  });

  test("returns the required lessons for the selected stage", () => {
    const lessons = getVisibleStageLessons({
      stage: projectStages.find((item) => item.id === "stage-agent"),
    });

    expect(lessons).toEqual(["w7l1", "w7l2", "w7l3", "w8l1", "w8l2", "w8l3"]);
  });

  test("aggregates JD keywords and resume bullets from completed stages", () => {
    const snapshot = getCareerSnapshot({
      projectStages,
      completedStageIds: ["stage-foundation", "stage-rag"],
    });

    expect(snapshot.keywords).toContain("RAG");
    expect(snapshot.resumeBullets[0]).toMatch(/最小模型调用/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/utils/product.test.js`

Expected: FAIL with `Cannot find module './product'` or missing exports from `productData.mjs`.

- [ ] **Step 3: Write minimal implementation**

```js
// react-course/src/data/productData.mjs
export const flagshipProject = {
  id: "ai-engineering-studio",
  title: "AI 工程实战项目",
  summary: "把最小调用、结构化输出、RAG、Agent、Eval 与部署串成一个完整学习项目。",
};

export const projectStages = [
  {
    id: "stage-foundation",
    order: 1,
    title: "最小调用与 Prompt 规格",
    summary: "先打通模型调用和 Prompt 规格化表达。",
    requiredLessonIds: ["w1l1", "w1l2", "w1l3", "w2l1", "w2l2", "w2l3"],
    todayTask: {
      title: "跑通最小模型调用",
      estimatedMinutes: 35,
      outcome: "知道消息角色和最小请求/返回闭环。",
    },
    acceptanceCriteria: ["跑通脚本", "能解释消息角色", "能写 1 份 Prompt 模板"],
    jdKeywords: ["LLM API", "Prompt"],
    resumeBullet:
      "完成最小模型调用与 Prompt 规格化工具，能够把模糊需求转换成稳定的任务模板。",
  },
  {
    id: "stage-structured-output",
    order: 2,
    title: "结构化输出与需求拆解",
    summary: "让模型输出变成程序可消费的稳定结果。",
    requiredLessonIds: ["w3l1", "w3l2", "w3l3"],
    todayTask: {
      title: "补齐 JSON 校验与重试",
      estimatedMinutes: 40,
      outcome: "知道如何把自然语言结果变成稳定的结构化输出。",
    },
    acceptanceCriteria: ["Schema 校验通过", "支持重试", "能输出结构化任务结果"],
    jdKeywords: ["JSON Schema", "结构化输出"],
    resumeBullet:
      "实现结构化输出校验与重试链路，把需求描述转换为可解析的研发计划结果。",
  },
  {
    id: "stage-rag",
    order: 3,
    title: "可引用 RAG 助手",
    summary: "完成切块、检索、拼接与引用回答的最小闭环。",
    requiredLessonIds: ["w4l1", "w4l2", "w4l3", "w5l1", "w5l2", "w5l3"],
    todayTask: {
      title: "完成可引用回答",
      estimatedMinutes: 45,
      outcome: "能解释为什么要带引用，以及 RAG 为什么会失败。",
    },
    acceptanceCriteria: ["能返回 topK", "回答带引用", "能解释切块策略影响"],
    jdKeywords: ["Embedding", "RAG", "检索"],
    resumeBullet:
      "构建带引用的 RAG 问答闭环，完成切块、检索排序与引用回答输出。",
  },
  {
    id: "stage-agent",
    order: 4,
    title: "Tool Calling 与 Agent 工作流",
    summary: "把工具调用、多步决策和观察循环接到项目里。",
    requiredLessonIds: ["w7l1", "w7l2", "w7l3", "w8l1", "w8l2", "w8l3"],
    todayTask: {
      title: "把工具调用接进工作流",
      estimatedMinutes: 50,
      outcome: "知道 Agent 什么时候有价值，什么时候不该乱用。",
    },
    acceptanceCriteria: ["至少 1 个工具成功调用", "能记录计划-执行-观察", "能解释 Agent 边界"],
    jdKeywords: ["Tool Calling", "Agent"],
    resumeBullet:
      "设计包含计划、执行、观察环节的 Agent 工作流，并接入外部工具能力。",
  },
  {
    id: "stage-eval-release",
    order: 5,
    title: "评测、护栏与发布",
    summary: "把项目从能跑升级成可评估、可治理、可上线的系统。",
    requiredLessonIds: ["w9l1", "w9l2", "w10l1", "w10l2", "w11l1", "w12l1"],
    todayTask: {
      title: "补齐评测与安全护栏",
      estimatedMinutes: 55,
      outcome: "知道上线前如何评测、如何做安全和成本治理。",
    },
    acceptanceCriteria: ["有回归题集", "有风险拦截规则", "能说明成本与延迟取舍"],
    jdKeywords: ["Eval", "Guardrails", "Observability", "Deployment"],
    resumeBullet:
      "为 AI 应用补齐评测集、护栏规则与发布治理策略，形成可上线的工程闭环。",
  },
];

export const learningHubSections = [
  { id: "hub-progress", title: "阶段进度" },
  { id: "hub-backlog", title: "待补知识点" },
  { id: "hub-reflection", title: "阶段复盘" },
];
```

```js
// react-course/src/utils/product.js
export function getCurrentStage({ projectStages, completedStageIds }) {
  return (
    projectStages.find((stage) => !completedStageIds.includes(stage.id)) ||
    projectStages[projectStages.length - 1]
  );
}

export function getTodayTask({ stage }) {
  return stage.todayTask;
}

export function getVisibleStageLessons({ stage }) {
  return stage.requiredLessonIds;
}

export function getCareerSnapshot({ projectStages, completedStageIds }) {
  const completedStages = projectStages.filter((stage) => completedStageIds.includes(stage.id));

  return {
    keywords: [...new Set(completedStages.flatMap((stage) => stage.jdKeywords))],
    resumeBullets: completedStages.map((stage) => stage.resumeBullet),
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/utils/product.test.js`

Expected: PASS with 3 passing tests in `src/utils/product.test.js`.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/data/productData.mjs react-course/src/utils/product.js react-course/src/utils/product.test.js
git commit -m "feat: add product stage data and selectors"
```

## Task 2: Replace the Top-Level Shell with the Formal Product Home

**Files:**
- Create: `react-course/src/components/ProductHomePage.jsx`
- Modify: `react-course/src/App.jsx`
- Modify: `react-course/src/App.test.jsx`
- Modify: `react-course/src/styles.css`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import App from "./App";

test("shows the product home hero and primary product navigation", async () => {
  render(<App />);

  expect(await screen.findByRole("button", { name: "项目闯关" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "阶段学习包" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "实验室" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "今天先做什么" })).toBeInTheDocument();
  expect(screen.getByText("当前旗舰项目")).toBeInTheDocument();
  expect(screen.getByText("下一步推荐")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.jsx`

Expected: FAIL because the current shell still exposes `课程中心 / 作业提交 / 在线讲义`.

- [ ] **Step 3: Write minimal implementation**

```jsx
// react-course/src/components/ProductHomePage.jsx
export default function ProductHomePage({
  flagshipProject,
  currentStage,
  todayTask,
  nextStep,
  overallProgress,
}) {
  return (
    <section className="product-home">
      <article className="card product-hero">
        <span className="eyebrow">Today</span>
        <h2>今天先做什么</h2>
        <p>{todayTask.title}</p>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>当前旗舰项目</strong>
            <span>{flagshipProject.title}</span>
          </div>
          <div className="mini-card">
            <strong>当前阶段</strong>
            <span>{currentStage.title}</span>
          </div>
          <div className="mini-card">
            <strong>下一步推荐</strong>
            <span>{nextStep.title}</span>
          </div>
          <div className="mini-card">
            <strong>整体进度</strong>
            <span>{overallProgress.percent}%</span>
          </div>
        </div>
      </article>
    </section>
  );
}
```

```jsx
// react-course/src/App.jsx
const productViews = [
  { id: "home", label: "首页" },
  { id: "project", label: "项目闯关" },
  { id: "stage", label: "阶段学习包" },
  { id: "lab", label: "实验室" },
  { id: "career", label: "求职地图" },
  { id: "hub", label: "学习中枢" },
  { id: "library", label: "文档库" },
];

const [activeView, setActiveView] = useLocalStorage("ai-product-view-v2", "home");
const [completedStageIds, setCompletedStageIds] = useLocalStorage("ai-product-stage-progress-v1", []);

const currentStage = useMemo(
  () => getCurrentStage({ projectStages, completedStageIds }),
  [completedStageIds],
);
const todayTask = useMemo(() => getTodayTask({ stage: currentStage }), [currentStage]);

function renderActiveView() {
  if (activeView === "home") {
    return (
      <ProductHomePage
        flagshipProject={flagshipProject}
        currentStage={currentStage}
        todayTask={todayTask}
        nextStep={recommendation}
        overallProgress={overallProgress}
      />
    );
  }

  return null;
}
```

```css
/* react-course/src/styles.css */
.product-home {
  display: grid;
  gap: 20px;
}

.product-hero h2 {
  margin: 8px 0 12px;
}

.product-top-nav {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.jsx`

Expected: PASS for the new home-shell assertion and any updated existing assertions.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/components/ProductHomePage.jsx react-course/src/App.jsx react-course/src/App.test.jsx react-course/src/styles.css
git commit -m "feat: add product home shell"
```

## Task 3: Add the Project Mainline and Stage Learning Pack Pages

**Files:**
- Create: `react-course/src/components/ProjectMainlinePage.jsx`
- Create: `react-course/src/components/StageLearningPackPage.jsx`
- Modify: `react-course/src/App.jsx`
- Modify: `react-course/src/App.test.jsx`
- Modify: `react-course/src/styles.css`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("lets the learner open the project mainline and current stage pack", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "项目闯关" }));
  expect(await screen.findByRole("heading", { name: "旗舰项目阶段图" })).toBeInTheDocument();
  expect(screen.getByText("本阶段交付物")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "进入阶段学习包" }));
  expect(await screen.findByRole("heading", { name: "阶段学习包" })).toBeInTheDocument();
  expect(screen.getByText("本阶段必修课")).toBeInTheDocument();
  expect(screen.getByText("阶段验收标准")).toBeInTheDocument();
  expect(screen.getByText("本阶段可写进简历的成果")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.jsx`

Expected: FAIL because the project view and stage-pack view do not exist yet.

- [ ] **Step 3: Write minimal implementation**

```jsx
// react-course/src/components/ProjectMainlinePage.jsx
export default function ProjectMainlinePage({
  projectStages,
  currentStageId,
  onOpenStagePack,
}) {
  return (
    <section className="project-mainline">
      <article className="card">
        <span className="eyebrow">Project</span>
        <h2>旗舰项目阶段图</h2>
        <div className="project-stage-grid">
          {projectStages.map((stage) => (
            <article
              key={stage.id}
              className={`mini-card ${stage.id === currentStageId ? "is-active-stage" : ""}`}
            >
              <strong>{stage.title}</strong>
              <p>{stage.summary}</p>
              <div className="section-block">
                <strong>本阶段交付物</strong>
                <span>{stage.resumeBullet}</span>
              </div>
              <button className="primary-button" onClick={() => onOpenStagePack(stage.id)}>
                进入阶段学习包
              </button>
            </article>
          ))}
        </div>
      </article>
    </section>
  );
}
```

```jsx
// react-course/src/components/StageLearningPackPage.jsx
export default function StageLearningPackPage({
  stage,
  requiredLessons,
  onOpenLesson,
}) {
  return (
    <section className="stage-learning-pack">
      <article className="card">
        <span className="eyebrow">Stage Pack</span>
        <h2>阶段学习包</h2>
        <p>{stage.summary}</p>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>本阶段必修课</strong>
            <span>{requiredLessons.length} 节</span>
          </div>
          <div className="mini-card">
            <strong>阶段验收标准</strong>
            <span>{stage.acceptanceCriteria.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>本阶段可写进简历的成果</strong>
            <span>{stage.resumeBullet}</span>
          </div>
        </div>
        <div className="stage-lesson-list">
          {requiredLessons.map((lesson) => (
            <button key={lesson.id} className="nav-item" onClick={() => onOpenLesson(lesson.id)}>
              <strong>{lesson.label}</strong>
              <small>{lesson.title}</small>
            </button>
          ))}
        </div>
      </article>
    </section>
  );
}
```

```jsx
// react-course/src/App.jsx
const [selectedStageId, setSelectedStageId] = useLocalStorage("ai-product-selected-stage-v1", "stage-foundation");

const selectedStage = useMemo(
  () => projectStages.find((stage) => stage.id === selectedStageId) || currentStage,
  [currentStage, selectedStageId],
);

const stageLessons = useMemo(() => {
  const lessonIds = getVisibleStageLessons({ stage: selectedStage });
  return weeks.flatMap((week) => week.lessons.filter((lesson) => lessonIds.includes(lesson.id)));
}, [selectedStage]);

function handleOpenStagePack(stageId) {
  setSelectedStageId(stageId);
  setActiveView("stage");
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.jsx`

Expected: PASS for the new project-flow assertions.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/components/ProjectMainlinePage.jsx react-course/src/components/StageLearningPackPage.jsx react-course/src/App.jsx react-course/src/App.test.jsx react-course/src/styles.css
git commit -m "feat: add project mainline and stage packs"
```

## Task 4: Deepen Lesson Detail for the Formal Teaching Model

**Files:**
- Modify: `react-course/src/data/courseData.mjs`
- Modify: `react-course/src/components/LessonPanel.jsx`
- Modify: `react-course/src/App.test.jsx`
- Modify: `react-course/src/styles.css`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import App from "./App";

test("shows deeper lesson sections for misconceptions, project application, and interview framing", async () => {
  render(<App />);

  expect(await screen.findByText("常见误区")).toBeInTheDocument();
  expect(screen.getByText("放到当前项目里怎么用")).toBeInTheDocument();
  expect(screen.getByText("真实案例")).toBeInTheDocument();
  expect(screen.getByText("面试怎么说")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.jsx`

Expected: FAIL because the lesson data and lesson panel do not yet render these sections.

- [ ] **Step 3: Write minimal implementation**

```js
// react-course/src/data/courseData.mjs
{
  id: "w5l1",
  label: "课时 1",
  title: "RAG 的完整工作流",
  why: "只会检索还不够。",
  easy: "像开卷考试。",
  deep: "检索、拼接、生成共同决定效果。",
  realCase: "客服知识库回答必须带引用，否则业务同学无法判断答案依据。",
  pitfalls: [
    "只堆更多文档，不检查切块和召回质量。",
    "回答很流畅，但没有引用来源。",
  ],
  projectApplication:
    "在当前项目里，这一课对应把文档检索结果和最终回答拼成一个可解释的问答闭环。",
  interviewAnswer:
    "我会先解释 RAG 的检索-拼接-生成链路，再说明为什么引用和切块策略会直接影响效果。",
}
```

```jsx
// react-course/src/components/LessonPanel.jsx
const lessonSections = [
  { id: "lesson-why", label: "为什么学" },
  { id: "lesson-pitfalls", label: "常见误区" },
  { id: "lesson-project-application", label: "放到当前项目里怎么用" },
  { id: "lesson-interview", label: "面试怎么说" },
];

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
    {lesson.pitfalls.map((item) => (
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

<section className="doc-section" id="lesson-interview">
  <div className="doc-section-head">
    <span className="eyebrow">Interview</span>
    <h4>面试怎么说</h4>
  </div>
  <p>{lesson.interviewAnswer}</p>
</section>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.jsx`

Expected: PASS for the deeper lesson-content assertions.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/data/courseData.mjs react-course/src/components/LessonPanel.jsx react-course/src/App.test.jsx react-course/src/styles.css
git commit -m "feat: deepen lesson teaching sections"
```

## Task 5: Upgrade Labs, Assignments, and the Career Map

**Files:**
- Create: `react-course/src/components/CareerMapPage.jsx`
- Modify: `react-course/src/data/demoRegistry.mjs`
- Modify: `react-course/src/data/capabilityData.mjs`
- Modify: `react-course/src/components/DemoLabPanel.jsx`
- Modify: `react-course/src/components/HomeworkPanel.jsx`
- Modify: `react-course/src/components/CapabilityMap.jsx`
- Modify: `react-course/src/App.jsx`
- Modify: `react-course/src/App.test.jsx`
- Modify: `react-course/src/styles.css`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("shows formal lab outputs and career mapping surfaces", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "实验室" }));
  expect(await screen.findByText("预期输出")).toBeInTheDocument();
  expect(screen.getByText("排查步骤")).toBeInTheDocument();
  expect(screen.getByText("完成证据")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "求职地图" }));
  expect(await screen.findByText("本阶段 JD 覆盖")).toBeInTheDocument();
  expect(screen.getByText("简历可写成果")).toBeInTheDocument();
  expect(screen.getByText("面试表达")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.jsx`

Expected: FAIL because the lab page and career page do not yet expose these sections.

- [ ] **Step 3: Write minimal implementation**

```js
// react-course/src/data/demoRegistry.mjs
"week-5": {
  title: "RAG 提示拼装 Demo",
  expectedOutput: "返回检索片段、最终 Prompt 和带引用回答。",
  troubleshootingSteps: [
    "先确认检索片段是否命中问题主题。",
    "再确认最终 Prompt 是否包含引用说明。",
  ],
  evidencePrompt: "截图展示检索结果、最终 Prompt 和回答结果。",
  stretchChallenge: "把 topK 从 2 改成 4，比对回答质量变化。",
}
```

```jsx
// react-course/src/components/DemoLabPanel.jsx
<section className="doc-section" id="lab-expected-output">
  <div className="doc-section-head">
    <span className="eyebrow">Output</span>
    <h4>预期输出</h4>
  </div>
  <p>{demo.expectedOutput}</p>
</section>

<section className="doc-section" id="lab-troubleshooting">
  <div className="doc-section-head">
    <span className="eyebrow">Fix</span>
    <h4>排查步骤</h4>
  </div>
  <ul>
    {demo.troubleshootingSteps.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
</section>

<section className="doc-section" id="lab-evidence">
  <div className="doc-section-head">
    <span className="eyebrow">Proof</span>
    <h4>完成证据</h4>
  </div>
  <p>{demo.evidencePrompt}</p>
</section>
```

```jsx
// react-course/src/components/CareerMapPage.jsx
export default function CareerMapPage({ currentStage, capabilityCoverage }) {
  return (
    <section className="career-map-page">
      <article className="card">
        <span className="eyebrow">Career</span>
        <h2>求职地图</h2>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>本阶段 JD 覆盖</strong>
            <span>{currentStage.jdKeywords.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>简历可写成果</strong>
            <span>{currentStage.resumeBullet}</span>
          </div>
          <div className="mini-card">
            <strong>面试表达</strong>
            <span>{currentStage.todayTask.outcome}</span>
          </div>
        </div>
        <CapabilityMap capabilityMap={capabilityCoverage} />
      </article>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/App.test.jsx`

Expected: PASS for the new lab and career-map assertions.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/components/CareerMapPage.jsx react-course/src/data/demoRegistry.mjs react-course/src/data/capabilityData.mjs react-course/src/components/DemoLabPanel.jsx react-course/src/components/HomeworkPanel.jsx react-course/src/components/CapabilityMap.jsx react-course/src/App.jsx react-course/src/App.test.jsx react-course/src/styles.css
git commit -m "feat: add formal labs and career mapping"
```

## Task 6: Add the Learning Hub and Secondary Doc Library, Then Polish the Product Shell

**Files:**
- Create: `react-course/src/components/LearningHubPage.jsx`
- Create: `react-course/src/components/DocLibraryPage.jsx`
- Modify: `react-course/src/App.jsx`
- Modify: `react-course/src/App.test.jsx`
- Modify: `react-course/src/styles.css`
- Modify: `react-course/README.md`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("shows the learning hub and the secondary doc library", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "学习中枢" }));
  expect(await screen.findByText("待补知识点")).toBeInTheDocument();
  expect(screen.getByText("阶段复盘")).toBeInTheDocument();
  expect(screen.getByText("最近实验")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "文档库" }));
  expect(await screen.findByRole("heading", { name: "知识图谱与文档库" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "RAG" })).toHaveAttribute("href", "#topic-rag");
  expect(screen.getByText("在线讲义阅读")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.jsx`

Expected: FAIL because the learning hub and doc-library pages do not exist yet.

- [ ] **Step 3: Write minimal implementation**

```jsx
// react-course/src/components/LearningHubPage.jsx
export default function LearningHubPage({
  currentStage,
  knowledgeBacklog,
  reflections,
  overallProgress,
}) {
  return (
    <section className="learning-hub-page">
      <article className="card">
        <span className="eyebrow">Hub</span>
        <h2>学习中枢</h2>
        <div className="meta-grid">
          <div className="mini-card">
            <strong>阶段进度</strong>
            <span>{overallProgress.percent}%</span>
          </div>
          <div className="mini-card">
            <strong>待补知识点</strong>
            <span>{knowledgeBacklog.join(" / ")}</span>
          </div>
          <div className="mini-card">
            <strong>阶段复盘</strong>
            <span>{reflections[currentStage.id] || "先完成本阶段后再写复盘。"}</span>
          </div>
          <div className="mini-card">
            <strong>最近实验</strong>
            <span>{currentStage.title}</span>
          </div>
        </div>
      </article>
    </section>
  );
}
```

```jsx
// react-course/src/components/DocLibraryPage.jsx
export default function DocLibraryPage({ handbookLoading, handbookError, handbookMarkdown, topics, MarkdownRenderer }) {
  return (
    <section className="doc-library-page">
      <article className="card">
        <span className="eyebrow">Library</span>
        <h2>知识图谱与文档库</h2>
        <nav className="sidebar-link-list" aria-label="主题导航">
          {topics.map((topic) => (
            <a key={topic.id} className="sidebar-link" href={`#topic-${topic.id}`}>
              {topic.label}
            </a>
          ))}
        </nav>
        <div className="doc-library-reading">
          <strong>在线讲义阅读</strong>
          {handbookLoading ? <p>正在加载讲义...</p> : null}
          {handbookError ? <p>{handbookError}</p> : null}
          {!handbookLoading && !handbookError ? (
            <MarkdownRenderer markdown={handbookMarkdown} emptyText="讲义内容为空。" />
          ) : null}
        </div>
      </article>
    </section>
  );
}
```

```jsx
// react-course/src/App.jsx
const [knowledgeBacklog] = useLocalStorage("ai-product-knowledge-backlog-v1", [
  "切块策略为什么影响召回质量",
  "Agent 什么时候值得上",
]);
const [stageReflections] = useLocalStorage("ai-product-stage-reflections-v1", {});

if (activeView === "hub") {
  return (
    <LearningHubPage
      currentStage={currentStage}
      knowledgeBacklog={knowledgeBacklog}
      reflections={stageReflections}
      overallProgress={overallProgress}
    />
  );
}

if (activeView === "library") {
  return (
    <DocLibraryPage
      handbookLoading={handbookLoading}
      handbookError={handbookError}
      handbookMarkdown={handbookMarkdown}
      topics={[
        { id: "rag", label: "RAG" },
        { id: "agent", label: "Agent" },
        { id: "eval", label: "Eval" },
      ]}
      MarkdownRenderer={MarkdownRenderer}
    />
  );
}
```

- [ ] **Step 4: Run full verification**

Run: `npm test`

Expected: PASS with all `src/App.test.jsx`, `src/utils/product.test.js`, and `basePath.test.js` tests green.

Run: `npm run build`

Expected: PASS with the production bundle emitted to `dist/`.

- [ ] **Step 5: Commit**

```bash
git add react-course/src/components/LearningHubPage.jsx react-course/src/components/DocLibraryPage.jsx react-course/src/App.jsx react-course/src/App.test.jsx react-course/src/styles.css react-course/README.md
git commit -m "feat: add learning hub and doc library"
```

## Self-Review

### Spec Coverage

- Product-first home page: Task 2
- Project mainline: Task 3
- Stage learning pack: Task 3
- Rich lesson detail: Task 4
- Formal lab design: Task 5
- Career map: Task 5
- Learning hub: Task 6
- Secondary knowledge graph / doc library: Task 6
- Daily task system and progress: Tasks 1, 2, and 6
- Job relevance and resume outcomes: Tasks 1 and 5
- GitHub Pages-safe behavior: Task 6 verification, while preserving existing `resolvePublicPath()` behavior already in the app

No approved spec section is left without a task.

### Placeholder Scan

- No placeholder markers remain.
- Each task includes exact file paths, commands, and concrete code blocks.
- Each verification step names expected failure or pass conditions.

### Type and Naming Consistency

- Stage identifiers use the same names throughout: `stage-foundation`, `stage-structured-output`, `stage-rag`, `stage-agent`, `stage-eval-release`.
- Selector names remain consistent throughout the plan: `getCurrentStage`, `getTodayTask`, `getVisibleStageLessons`, `getCareerSnapshot`.
- Top-level product views remain consistent throughout the plan: `home`, `project`, `stage`, `lab`, `career`, `hub`, `library`.
