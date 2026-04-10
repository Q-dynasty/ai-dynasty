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

afterEach(() => {
  globalThis.fetch = baseFetch;
});

beforeEach(() => {
  localStorage.clear();
});

test("shows the new guided-learning homepage sections", async () => {
  render(<App />);

  expect(await screen.findByText("开始学习")).toBeInTheDocument();
  expect(await screen.findByText("学习主线")).toBeInTheDocument();
  expect(await screen.findByText("岗位能力地图")).toBeInTheDocument();
});

test("shows docs homepage shortcuts for the main learning sections", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: "文档首页" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "快速开始" })).toHaveAttribute("href", "#start-here");
  expect(screen.getByRole("link", { name: "学习路径" })).toHaveAttribute("href", "#learning-paths");
  expect(screen.getByRole("link", { name: "岗位能力地图" })).toHaveAttribute("href", "#capability-map");
});

test("switches lesson explanation modes and shows prerequisite rescue guidance", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "课程中心" }));
  await user.click(await screen.findByRole("button", { name: /第 2 周/i }));
  await user.click(screen.getByRole("button", { name: "工程版" }));

  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});

test("shows a generated on-this-page table of contents for longform lesson headings", async () => {
  mockLessonMarkdownFetch();
  render(<App />);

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

test("shows an on-this-page table of contents for the selected lesson", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(await screen.findByRole("button", { name: /第 2 周/i }));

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
  const user = userEvent.setup();

  render(<App />);

  await user.click(await screen.findByRole("button", { name: /第 2 周/i }));

  expect(await screen.findByRole("heading", { name: "为什么学" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "课堂流程" })).toBeInTheDocument();
});

test("shows guided lab metadata for beginners", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: /动手实验室/i })).toBeInTheDocument();
  expect(screen.getAllByText("完成标准").length).toBeGreaterThan(0);
  expect(screen.getByText("常见报错")).toBeInTheDocument();
  expect(screen.getByText("知道如何配置 OPENAI_API_KEY")).toBeInTheDocument();
});

test("shows job metadata on lessons and updates capability coverage after completion", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(await screen.findByRole("button", { name: /第 2 周/i }));

  expect(await screen.findByRole("heading", { name: "覆盖岗位" })).toBeInTheDocument();
  expect(screen.getByText("JD 高频关键词")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "标记为已完成" }));

  expect(screen.getByText(/已覆盖 1\/6/)).toBeInTheDocument();
});

test("renders lesson 1 as a longform document with hero metadata", async () => {
  mockLessonMarkdownFetch();
  render(<App />);

  expect(await screen.findByText("Lesson 01")).toBeInTheDocument();
  expect(screen.getByText("什么是大模型", { selector: ".lesson-doc-title" })).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "什么是大模型" }),
  ).not.toBeInTheDocument();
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
  mockLessonMarkdownFetch();
  render(<App />);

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
  const user = userEvent.setup();

  render(<App />);

  await user.click(await screen.findByRole("button", { name: /第 2 周/i }));

  expect(screen.getByRole("link", { name: "为什么学" })).toHaveAttribute("href", "#lesson-why");
  expect(screen.getByRole("link", { name: "通俗理解" })).toHaveAttribute(
    "href",
    "#lesson-explanation",
  );
  expect(screen.getByRole("link", { name: "覆盖岗位" })).toHaveAttribute(
    "href",
    "#lesson-role-coverage",
  );
  expect(screen.getByRole("link", { name: "课堂流程" })).toHaveAttribute("href", "#lesson-flow");
  expect(screen.getByRole("link", { name: "练习与产出" })).toHaveAttribute(
    "href",
    "#lesson-practice",
  );
  expect(screen.getByRole("link", { name: "完成标准" })).toHaveAttribute(
    "href",
    "#lesson-completion",
  );
});
