# React Course Redesign Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `react-course/` into a guided AI learning platform with beginner-friendly entry, richer lesson interaction, guided labs, and JD-aligned capability mapping.

**Architecture:** Keep the Vite + React app as a client-only experience backed by richer static course metadata. Refactor the current week-first layout into a path-first shell with onboarding, recommendation cards, capability mapping, and upgraded lesson/lab panels while preserving existing handbook and examples as content sources.

**Tech Stack:** React 18, Vite 5, localStorage persistence, CSS, optional Vitest + Testing Library for UI behavior coverage

---

## Comparable Product Patterns To Borrow

Borrow interaction patterns, not branding or copy:

- DeepLearning.AI: clear learning path framing and practical build-first positioning
- DataCamp: skill-track style progression and "what to do next" orientation
- Hugging Face Course: chapter-to-practice linkage and hands-on concept explanation
- Coursera guided certificate products: job-outcome framing and milestone progression

These references should influence:

- guided entry
- path cards
- milestone clarity
- capability coverage visibility
- lesson-to-lab linking

### Task 1: Add test infrastructure for React behavior changes

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/package.json`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/vite.config.js`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/test/setup.js`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("shows guided start content and lets the learner switch explanation modes", async () => {
  const user = userEvent.setup();

  render(<App />);

  expect(screen.getByText("开始学习")).toBeInTheDocument();
  expect(screen.getByText("学习主线")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "课程中心" }));
  await user.click(screen.getByRole("button", { name: /课时 1/i }));
  await user.click(screen.getByRole("button", { name: "小白版" }));

  expect(screen.getByText(/像一个见多识广/)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because test tooling and new UI content do not exist yet.

- [ ] **Step 3: Write minimal implementation**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@vitejs/plugin-react": "^4.7.0",
    "jsdom": "^26.0.0",
    "vite": "^5.3.5",
    "vitest": "^2.1.8"
  }
}
```

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
});
```

```js
import "@testing-library/jest-dom";
```

- [ ] **Step 4: Run test to verify it passes or now fails for the intended UI gap**

Run: `npm test -- --runInBand`
Expected: FAIL on missing guided-start UI assertions, proving the harness is working.

- [ ] **Step 5: Checkpoint**

If `node_modules` is missing, run `npm install` before continuing. Since this workspace is not a git repository, record progress in the plan file instead of committing.

### Task 2: Expand the course data model for guided learning and JD coverage

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/courseData.mjs`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/demoRegistry.mjs`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/capabilityData.mjs`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/utils/course.js`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("shows role capability coverage and a recommended next step", () => {
  render(<App />);

  expect(screen.getByText("岗位能力地图")).toBeInTheDocument();
  expect(screen.getByText("下一步推荐")).toBeInTheDocument();
  expect(screen.getByText("AI 应用开发工程师")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because capability data and recommendation UI do not exist yet.

- [ ] **Step 3: Write minimal implementation**

```js
export const learningPaths = [
  {
    id: "zero-basics",
    title: "零基础预备",
    audience: "不会 API、命令行、JSON 的学习者",
    milestone: "跑通第一个模型调用闭环",
    weekIds: ["week-1", "week-2"],
  },
  {
    id: "app-builder",
    title: "AI 应用开发主线",
    audience: "想快速做出可演示 AI 小项目的人",
    milestone: "做出 Prompt、RAG、工具调用和 Agent 小闭环",
    weekIds: ["week-3", "week-4", "week-5", "week-7", "week-8"],
  },
];

export const capabilityMap = [
  {
    role: "AI 应用开发工程师",
    capabilities: [
      {
        id: "llm-api",
        title: "LLM API 接入",
        lessons: ["w1l3", "w2l3"],
        projects: ["最小调用 Demo", "Prompt Playground"],
      },
    ],
  },
];
```

```js
export function getRecommendedNextStep({ weeks, selectedWeek, selectedLesson }) {
  return {
    title: selectedLesson.title,
    reason: `建议继续 ${selectedWeek.label}，先完成本课再进入实验。`,
    actionLabel: "开始学习",
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS for capability and recommendation rendering.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS with the expanded data model compiling correctly.

### Task 3: Build the new guided home shell and path dashboard

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/StartHerePanel.jsx`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/PathDashboard.jsx`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/hooks/useLocalStorage.js`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("lets a beginner choose a starting profile and updates the recommended path", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "零基础转行" }));

  expect(screen.getByText("推荐起点：零基础预备")).toBeInTheDocument();
  expect(screen.getByText("今日第一步")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because onboarding profile selection is not implemented yet.

- [ ] **Step 3: Write minimal implementation**

```jsx
<StartHerePanel
  learnerProfile={learnerProfile}
  onSelectProfile={setLearnerProfile}
  recommendation={recommendation}
/>
<PathDashboard
  learningPaths={learningPaths}
  selectedPathId={selectedPathId}
  onSelectPath={setSelectedPathId}
  recommendation={recommendation}
/>
```

```jsx
export default function StartHerePanel({ learnerProfile, onSelectProfile, recommendation }) {
  return (
    <section className="card">
      <span className="eyebrow">Start Here</span>
      <h2>开始学习</h2>
      <div className="profile-grid">
        {["零基础转行", "开发转 AI", "求职冲刺"].map((label) => (
          <button key={label} className={learnerProfile === label ? "profile-card active" : "profile-card"} onClick={() => onSelectProfile(label)}>
            {label}
          </button>
        ))}
      </div>
      <p>推荐起点：{recommendation.pathTitle}</p>
      <p>今日第一步：{recommendation.title}</p>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS for profile-driven recommendation behavior.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS and home view renders without runtime errors.

### Task 4: Add the capability map and project journey views

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/CapabilityMap.jsx`
- Create: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/ProjectJourneyPanel.jsx`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/utils/course.js`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("shows role capability cards and project milestones", () => {
  render(<App />);

  expect(screen.getByText("岗位能力地图")).toBeInTheDocument();
  expect(screen.getByText("项目闯关")).toBeInTheDocument();
  expect(screen.getByText("RAG 助手")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because these views are not rendered yet.

- [ ] **Step 3: Write minimal implementation**

```jsx
<CapabilityMap capabilityMap={capabilityMap} completedLessonIds={completedLessonIds} />
<ProjectJourneyPanel projects={projectJourney} completedLessonIds={completedLessonIds} />
```

```jsx
export default function CapabilityMap({ capabilityMap }) {
  return (
    <section className="card">
      <span className="eyebrow">Capability Map</span>
      <h3>岗位能力地图</h3>
      {capabilityMap.map((role) => (
        <article key={role.role} className="mini-card">
          <strong>{role.role}</strong>
        </article>
      ))}
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS for capability and project milestone rendering.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS with all new panels imported and rendered.

### Task 5: Upgrade lesson details to support beginner, engineering, and interview modes

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/LessonPanel.jsx`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/courseData.mjs`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("switches lesson explanation mode and shows prerequisite rescue guidance", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "课程中心" }));
  await user.click(screen.getByRole("button", { name: "工程版" }));

  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because explanation modes and rescue guidance are not implemented yet.

- [ ] **Step 3: Write minimal implementation**

```jsx
const explanationModes = [
  { id: "beginner", label: "小白版" },
  { id: "engineering", label: "工程版" },
  { id: "interview", label: "面试版" },
];
```

```jsx
<div className="view-switcher">
  {explanationModes.map((mode) => (
    <button key={mode.id} className={`view-button ${activeMode === mode.id ? "active" : ""}`} onClick={() => onModeChange(mode.id)}>
      {mode.label}
    </button>
  ))}
</div>
<div className="section-block">
  <strong>{activeMode === "engineering" ? "系统视角" : activeMode === "interview" ? "面试表达" : "通俗理解"}</strong>
  <p>{lesson.explanations[activeMode]}</p>
</div>
<div className="mini-card">
  <strong>如果你现在看不懂</strong>
  <span>{lesson.prerequisiteRescue}</span>
</div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS for lesson mode switching behavior.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS with updated lesson data and props.

### Task 6: Turn weekly demos into guided lab tasks

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/DemoLabPanel.jsx`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/demoRegistry.mjs`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("shows guided lab metadata including prerequisites and done criteria", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "课程中心" }));

  expect(screen.getByText("动手实验室")).toBeInTheDocument();
  expect(screen.getByText("完成标准")).toBeInTheDocument();
  expect(screen.getByText("常见报错")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL because the demo panel only exposes input/output and code today.

- [ ] **Step 3: Write minimal implementation**

```jsx
<div className="meta-grid">
  <div className="mini-card">
    <strong>前置知识</strong>
    <span>{demo.prerequisites.join(" / ")}</span>
  </div>
  <div className="mini-card">
    <strong>预计时间</strong>
    <span>{demo.estimatedMinutes} 分钟</span>
  </div>
</div>
<div className="section-block">
  <strong>完成标准</strong>
  <ul>{demo.doneCriteria.map((item) => <li key={item}>{item}</li>)}</ul>
</div>
<div className="section-block">
  <strong>常见报错</strong>
  <ul>{demo.commonErrors.map((item) => <li key={item}>{item}</li>)}</ul>
</div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS for guided lab metadata.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS with updated demo registry schema.

### Task 7: Refresh the visual system and layout hierarchy

**Files:**
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/styles.css`
- Modify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Test: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.test.jsx`

- [ ] **Step 1: Write the failing test**

```jsx
test("renders the redesigned navigation labels", () => {
  render(<App />);

  expect(screen.getByText("开始学习")).toBeInTheDocument();
  expect(screen.getByText("学习主线")).toBeInTheDocument();
  expect(screen.getByText("项目闯关")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand`
Expected: FAIL until the new layout and labels are in place.

- [ ] **Step 3: Write minimal implementation**

```css
:root {
  --bg: #f4efe5;
  --panel: rgba(255, 250, 242, 0.82);
  --panel-strong: #fffaf2;
  --ink: #1f2937;
  --muted: #5d6b7e;
  --primary: #ff6b2c;
  --accent: #1f8a70;
  --gold: #d8a200;
}

.hero-shell {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
  gap: 18px;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --runInBand`
Expected: PASS with new structural labels rendered.

- [ ] **Step 5: Checkpoint**

Run: `npm run build`
Expected: PASS and the new layout remains responsive.

### Task 8: Final verification for Phase 1

**Files:**
- Verify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/App.jsx`
- Verify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/components/*.jsx`
- Verify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/data/*.mjs`
- Verify: `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup/react-course/src/styles.css`

- [ ] **Step 1: Run targeted tests**

Run: `npm test -- --runInBand`
Expected: PASS.

- [ ] **Step 2: Run production build**

Run: `npm run build`
Expected: PASS with generated production bundle.

- [ ] **Step 3: Manual smoke check**

Run: `npm run dev`
Expected:
- home page shows guided entry
- course view shows lesson modes
- capability map renders
- demo lab shows guided metadata
- handbook view still loads

- [ ] **Step 4: Record completion**

Because `/Users/trunk/Desktop/trunk/p-pro/agi/ai-sdddup` is not a git repository, record verification results in the final handoff instead of committing.
