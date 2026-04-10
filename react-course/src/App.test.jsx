import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { extractLessonHeadings } from "./utils/lessonDoc.js";
import { renderMarkdown as renderLessonMarkdown } from "./utils/markdown.jsx";

const baseFetch = globalThis.fetch;
const lesson1MarkdownPath = path.resolve(
  process.cwd(),
  "public/lessons/week-01/lesson-01.md",
);
const lesson1Markdown = fs.readFileSync(lesson1MarkdownPath, "utf-8");
const legacyStageProgress = {
  selectedWeekId: "week-2",
  selectedLessonId: "w2l1",
  completedLessonIds: [],
  lastVisitedAt: "",
};

function mockLessonMarkdownFetch() {
  globalThis.fetch = async (input) => {
    const url = String(input);

    if (url.endsWith("lessons/week-01/lesson-01.md")) {
      return {
        ok: true,
        async text() {
          return lesson1Markdown;
        },
      };
    }

    return baseFetch(input);
  };
}

function seedLegacyStageView() {
  localStorage.setItem("ai-product-view-v2", JSON.stringify("stage"));
  localStorage.setItem("ai-product-selected-stage-v1", JSON.stringify("stage-foundation"));
  localStorage.setItem("ai-course-progress-v1", JSON.stringify(legacyStageProgress));
}

afterEach(() => {
  globalThis.fetch = baseFetch;
});

beforeEach(() => {
  localStorage.clear();
});

test("shows the product home hero and primary product navigation", async () => {
  render(<App />);

  expect(await screen.findByRole("button", { name: "项目闯关" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "阶段学习包" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "实验室" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "今天先做什么" })).toBeInTheDocument();
  expect(screen.getByText("当前旗舰项目")).toBeInTheDocument();
  expect(screen.getByText("下一步推荐")).toBeInTheDocument();
});

test("shows the product home project summary cards", async () => {
  render(<App />);

  expect(await screen.findByText("当前旗舰项目")).toBeInTheDocument();
  expect(screen.getAllByText("当前阶段").length).toBeGreaterThan(0);
  expect(screen.getByText("整体进度")).toBeInTheDocument();
});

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

test("shows longform lesson sections for lesson 1 inside the stage pack", async () => {
  const user = userEvent.setup();

  mockLessonMarkdownFetch();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));

  expect(await screen.findByRole("heading", { level: 2, name: "你为什么会误解大模型" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: "它和传统系统到底有什么不同" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: "常见误区" })).toBeInTheDocument();
});

test("switches lesson explanation modes and shows prerequisite rescue guidance", async () => {
  const user = userEvent.setup();

  seedLegacyStageView();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "工程版" }));

  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});

test("shows a generated on-this-page table of contents for longform lesson headings", async () => {
  const user = userEvent.setup();

  mockLessonMarkdownFetch();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));

  expect(await screen.findByRole("link", { name: "你为什么会误解大模型" })).toHaveAttribute(
    "href",
    "#lesson-section-2",
  );
  expect(
    screen.getByRole("heading", { level: 2, name: "你为什么会误解大模型" }),
  ).toHaveAttribute("id", "lesson-section-2");
  expect(screen.getByRole("link", { name: "第一个最小调用长什么样" })).toHaveAttribute(
    "href",
    "#lesson-section-7",
  );
  expect(
    screen.getByRole("heading", { level: 2, name: "第一个最小调用长什么样" }),
  ).toHaveAttribute("id", "lesson-section-7");
});

test("shows an on-this-page table of contents for the selected legacy lesson", async () => {
  seedLegacyStageView();
  render(<App />);

  expect(await screen.findByRole("heading", { name: "本页目录" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "为什么学" })).toHaveAttribute("href", "#lesson-why");
  expect(screen.getByRole("link", { name: "覆盖岗位" })).toHaveAttribute(
    "href",
    "#lesson-role-coverage",
  );
  expect(screen.getByRole("link", { name: "完成标准" })).toHaveAttribute(
    "href",
    "#lesson-completion",
  );
});

test("falls back to the legacy lesson layout for lessons without lessonDocPath", async () => {
  seedLegacyStageView();
  render(<App />);

  expect(await screen.findByRole("heading", { name: "为什么学" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "课堂流程" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "小白版" })).toBeInTheDocument();
});

test("shows guided lab metadata for beginners", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "实验室" }));
  expect(await screen.findByRole("heading", { name: /动手实验室/i })).toBeInTheDocument();
  expect(screen.getAllByText("完成标准").length).toBeGreaterThan(0);
  expect(screen.getByText("常见报错")).toBeInTheDocument();
  expect(screen.getByText("知道如何配置 OPENAI_API_KEY")).toBeInTheDocument();
});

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

test("shows job metadata on lessons and updates capability coverage after completion", async () => {
  const user = userEvent.setup();

  seedLegacyStageView();
  render(<App />);

  expect(await screen.findByRole("heading", { name: "覆盖岗位" })).toBeInTheDocument();
  expect(screen.getByText("JD 高频关键词")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "标记为已完成" }));

  expect(screen.getByText(/已覆盖 1\/6/)).toBeInTheDocument();
});

test("renders lesson 1 as a longform document with hero metadata", async () => {
  const user = userEvent.setup();

  mockLessonMarkdownFetch();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));

  expect(await screen.findByText("Lesson 01")).toBeInTheDocument();
  expect(screen.getByText("什么是大模型", { selector: ".lesson-doc-title" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "什么是大模型" })).not.toBeInTheDocument();
  expect(
    screen.getByRole("heading", { level: 1, name: "Lesson 01：认识大模型的第一层系统认知" }),
  ).toBeInTheDocument();
  expect(screen.getByText("预计阅读 25-40 分钟")).toBeInTheDocument();
  expect(
    screen.getByText("适合有前后端基础、刚进入 AI 开发的工程师"),
  ).toBeInTheDocument();
  expect(
    screen.getByText("从错误直觉切入，建立 AI 开发的第一层系统认知。"),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      /通过这个最小脚本你能实现一轮 prompt→HTTP→模型返回→日志的闭环/,
    ),
  ).toBeInTheDocument();
});

test("renders lesson 1 with document-first reading cues instead of legacy explanation controls", async () => {
  const user = userEvent.setup();

  mockLessonMarkdownFetch();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));

  expect(await screen.findByText("你将学会什么")).toBeInTheDocument();
  expect(screen.queryByText("小白版")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "本页目录" })).toBeInTheDocument();
});

test("ignores fenced code blocks when extracting lesson doc headings", () => {
  const markdown = `
## 正常标题

\`\`\`md
## 这应该被忽略
\`\`\`

## 第二个标题
  `;

  expect(extractLessonHeadings(markdown)).toEqual([
    { id: "lesson-section-1", label: "正常标题" },
    { id: "lesson-section-2", label: "第二个标题" },
  ]);
});

test("renders code blocks without injecting the language as comments", () => {
  const markdown = `
\`\`\`js
const value = 42;
\`\`\`
  `;

  render(<div>{renderLessonMarkdown(markdown)}</div>);

  expect(screen.getByText("const value = 42;")).toBeInTheDocument();
  expect(screen.queryByText("// js")).not.toBeInTheDocument();
});

test("shows the full legacy table of contents entries", async () => {
  seedLegacyStageView();
  render(<App />);

  expect(screen.getByRole("link", { name: "为什么学" })).toHaveAttribute("href", "#lesson-why");
  expect(screen.getByRole("link", { name: "真实案例" })).toHaveAttribute(
    "href",
    "#lesson-real-case",
  );
  expect(screen.getByRole("link", { name: "常见误区" })).toHaveAttribute(
    "href",
    "#lesson-pitfalls",
  );
  expect(screen.getByRole("link", { name: "项目应用" })).toHaveAttribute(
    "href",
    "#lesson-project-application",
  );
  expect(screen.getByRole("link", { name: "覆盖岗位" })).toHaveAttribute(
    "href",
    "#lesson-role-coverage",
  );
  expect(screen.getByRole("link", { name: "面试表达" })).toHaveAttribute(
    "href",
    "#lesson-interview",
  );
  expect(screen.getByRole("link", { name: "完成标准" })).toHaveAttribute(
    "href",
    "#lesson-completion",
  );
});
