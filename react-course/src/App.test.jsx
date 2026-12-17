import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "./App";
import {
  STORAGE_KEY,
  createDefaultState,
  createBackup,
} from "./utils/learningState";

async function openCourse(user) {
  await user.click(screen.getByRole("button", { name: "课程中心" }));
}

test("guides a beginner from preparation to a stage learning pack", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "零基础预备站" }),
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole("button", { name: /进入阶段学习包/ }),
  ).toHaveLength(8);
  await user.click(screen.getByRole("button", { name: /开始第一课/ }));
  expect(
    screen.getByRole("heading", { name: "让 AI 回答第一个问题" }),
  ).toBeInTheDocument();
  expect(screen.getByText("真实项目案例")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "工程版" }));
  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});

test("opens career lab practice entry", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "实战练习" }));
  expect(
    screen.getByRole("heading", { name: "Python 求职导向实战练习" }),
  ).toBeInTheDocument();
  expect(screen.getByText("25 个离线测试用例通过")).toBeInTheDocument();
});

test("advances recommendations after a completed lesson and restores after remount", async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await openCourse(user);
  await user.click(screen.getByRole("button", { name: "标记为已完成" }));
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)).progress.completedLessonIds,
  ).toEqual(["w1l1"]);
  await user.click(screen.getByRole("button", { name: "学习首页" }));
  expect(
    screen.getByRole("heading", { name: "Token、上下文和参数" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /继续学习/ }));
  expect(
    screen.getByRole("heading", { name: "Token、上下文和参数" }),
  ).toBeInTheDocument();
  unmount();
  render(<App />);
  await screen.findByText("// test example code");
  expect(
    screen.getByRole("heading", { name: "Token、上下文和参数" }),
  ).toBeInTheDocument();
});

test("selected learning path changes the actionable recommendation", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: /工程化主线/ }));
  await user.click(screen.getByRole("button", { name: /开始第一课/ }));
  expect(screen.getByLabelText("选择学习周次")).toHaveValue("week-6");
});

test("autosaves homework across views and weeks and validates submission", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "作业提交" }));
  await user.click(screen.getByRole("button", { name: "提交作业" }));
  expect(screen.getByRole("status")).toHaveTextContent(
    "请填写提交标题和作业总结",
  );
  await user.type(
    screen.getByLabelText("作业总结"),
    "我理解了模型输出需要核验。",
  );
  await user.selectOptions(screen.getByLabelText("选择学习周次"), "week-2");
  expect(screen.getByLabelText("作业总结")).toHaveValue("");
  await user.selectOptions(screen.getByLabelText("选择学习周次"), "week-1");
  expect(screen.getByLabelText("作业总结")).toHaveValue(
    "我理解了模型输出需要核验。",
  );
  await user.click(screen.getByRole("button", { name: "提交作业" }));
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)).homework["week-1"].status,
  ).toBe("submitted");
  await user.click(screen.getByRole("button", { name: "学习首页" }));
  await user.click(screen.getByRole("button", { name: "作业提交" }));
  expect(screen.getByLabelText("作业总结")).toHaveValue(
    "我理解了模型输出需要核验。",
  );
});

test("records quiz feedback, stage checks and bookmarks durably", async () => {
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  await user.click(screen.getByRole("button", { name: "收藏本课" }));
  await user.click(screen.getByLabelText("画出请求、模型、响应的链路"));
  await user.click(screen.getByLabelText("否，仍需核对证据"));
  await user.click(screen.getByLabelText("本次任务需要的指令和资料"));
  await user.click(screen.getByRole("button", { name: "查看结果与解析" }));
  expect(screen.getByText(/本次答对 2\/2/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "学习记录" }));
  expect(
    screen.getByRole("button", { name: "第 1 周 什么是大模型" }),
  ).toBeInTheDocument();
  expect(screen.getByText("自查 1/3 项")).toBeInTheDocument();
});

test("identifies local simulations and preserves lab history across navigation", async () => {
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  expect(screen.getByText(/本地教学模拟/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "运行本地模拟" }));
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)).labRuns["week-1"],
  ).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "学习首页" }));
  await openCourse(user);
  expect(screen.getByText(/输入：请用 3 句话/)).toBeInTheDocument();
  expect(screen.getByText("知道如何配置 OPENAI_API_KEY")).toBeInTheDocument();
});

test("search opens a matching course and frontier has attributed official sources", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole("searchbox"), "Token");
  await user.click(
    within(screen.getByLabelText("搜索结果")).getByRole("button", {
      name: /Token、上下文和参数/,
    }),
  );
  expect(
    screen.getByRole("heading", { name: "Token、上下文和参数" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /前沿专题/ }));
  expect(screen.getByRole("link", { name: /MCP 官方入门/ })).toHaveAttribute(
    "href",
    "https://modelcontextprotocol.io/docs/getting-started/intro",
  );
  expect(screen.getAllByText("来源核验：2026-11-15")).toHaveLength(4);
});

test("recovers from corrupt saved state without overwriting it on mount", () => {
  localStorage.setItem(STORAGE_KEY, "{broken");
  render(<App />);
  expect(screen.getByRole("alert")).toHaveTextContent("无法读取");
  expect(localStorage.getItem(STORAGE_KEY)).toBe("{broken");
});

test("keeps the app usable when browser persistence fails", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("Quota exceeded");
  });
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  expect(screen.getByRole("alert")).toHaveTextContent("浏览器未能保存记录");
  await user.click(screen.getByRole("button", { name: "标记为已完成" }));
  expect(
    screen.getByRole("button", { name: "标记为未完成" }),
  ).toBeInTheDocument();
});

test("failed text resources offer a working retry", async () => {
  const user = userEvent.setup();
  render(<App />);
  globalThis.fetch.mockRejectedValueOnce(new Error("network"));
  await user.click(screen.getByRole("button", { name: "在线讲义" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "资源暂时无法加载",
  );
  await user.click(screen.getByRole("button", { name: "重试加载讲义" }));
  expect(
    await screen.findByRole("heading", { name: "测试讲义" }),
  ).toBeInTheDocument();
});

test("backup import is validated and only replaces data after explicit confirmation", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("button", { name: "学习记录" }));
  const state = createDefaultState();
  state.notes = "恢复的学习笔记";
  state.progress.completedLessonIds = ["w1l1"];
  const file = new File([createBackup(state)], "backup.json", {
    type: "application/json",
  });
  file.text = async () => createBackup(state);
  await user.upload(screen.getByLabelText("选择备份文件"), file);
  expect(await screen.findByText(/备份包含 1 个已读课时/)).toBeInTheDocument();
  expect(screen.getByLabelText("学习笔记与阶段复盘")).toHaveValue("");
  await user.click(screen.getByRole("button", { name: "确认替换并恢复" }));
  expect(screen.getByLabelText("学习笔记与阶段复盘")).toHaveValue(
    "恢复的学习笔记",
  );
  await waitFor(() =>
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).notes).toBe(
      "恢复的学习笔记",
    ),
  );
});

test("checks prompt structure, reports omissions, and accepts the learner's repair", async () => {
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  await user.selectOptions(screen.getByLabelText("选择学习周次"), "week-2");
  await user.click(screen.getByRole("button", { name: "检查提示词" }));
  expect(screen.getByRole("status")).toHaveTextContent("校验未通过");
  expect(screen.getAllByText(/缺少“格式”/).length).toBeGreaterThan(0);
  await user.click(screen.getByRole("button", { name: "缺少格式" }));
  const input = screen.getByLabelText("待检查的提示词");
  await user.type(input, "{end}{enter}格式：用表格列出事项、负责人、截止日期");
  await user.click(screen.getByRole("button", { name: "检查提示词" }));
  expect(screen.getByRole("status")).toHaveTextContent("四个字段已填好");
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).labRuns["week-2"][0].result)
    .toContain("格式：用表格列出事项、负责人、截止日期");
});

test("lets learners observe a failed JSON validation and repair it", async () => {
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  await user.selectOptions(screen.getByLabelText("选择学习周次"), "week-3");
  await user.click(
    screen.getByRole("button", { name: "字段错误", exact: true }),
  );
  await user.click(
    screen.getByRole("button", { name: "校验 JSON", exact: true }),
  );
  expect(screen.getByRole("status")).toHaveTextContent("校验未通过");
  expect(screen.getAllByText(/tasks\[1\]/).length).toBeGreaterThan(0);
  await user.click(
    screen.getByRole("button", { name: "合法示例", exact: true }),
  );
  await user.click(
    screen.getByRole("button", { name: "校验 JSON", exact: true }),
  );
  expect(screen.getByRole("status")).toHaveTextContent("结构校验通过");
  expect(
    JSON.parse(localStorage.getItem(STORAGE_KEY)).labRuns["week-3"],
  ).toHaveLength(2);
  expect(
    screen.getByRole("link", { name: "Node 校验模块（必需）" }),
  ).toHaveAttribute("download");
});

test("loads the first-run guide inside the lab and provides a downloadable copy", async () => {
  const guide = (await import("../public/examples/week-01/README.md?raw"))
    .default;
  const { mockFetch } = await import("./test/setup");
  globalThis.fetch.mockImplementation((input) =>
    String(input).endsWith("/examples/week-01/README.md")
      ? Promise.resolve({
          ok: true,
          headers: new Headers({ "content-type": "text/markdown" }),
          text: async () => guide,
        })
      : mockFetch(input),
  );
  const user = userEvent.setup();
  render(<App />);
  await openCourse(user);
  await user.click(screen.getByText("首次运行与排错指南", { exact: true }));
  expect(
    await screen.findByRole("heading", {
      name: "第一周：从离线演练到真实调用",
    }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "下载运行指南" })).toHaveAttribute(
    "href",
    "/examples/week-01/README.md",
  );
  expect(screen.getByRole("link", { name: "下载运行指南" })).toHaveAttribute(
    "download",
  );
  expect(
    screen.getByRole("link", { name: "OpenAI Error codes" }),
  ).toHaveAttribute("rel", "noreferrer");
});
