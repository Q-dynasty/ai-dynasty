import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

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
  await user.click(screen.getByRole("button", { name: "工程版" }));

  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});

test("shows an on-this-page table of contents for the selected lesson", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: "本页目录" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "为什么学" })).toHaveAttribute("href", "#lesson-why");
  expect(screen.getByRole("link", { name: "岗位覆盖" })).toHaveAttribute(
    "href",
    "#lesson-role-coverage",
  );
  expect(screen.getByRole("link", { name: "完成标准" })).toHaveAttribute(
    "href",
    "#lesson-completion",
  );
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

  expect(await screen.findByText("岗位覆盖")).toBeInTheDocument();
  expect(screen.getByText("JD 高频关键词")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "标记为已完成" }));

  expect(screen.getByText(/已覆盖 1\/6/)).toBeInTheDocument();
});
