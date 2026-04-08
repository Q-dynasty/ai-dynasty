import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

test("shows deeper lesson sections for misconceptions, project application, and interview framing", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));

  expect(await screen.findByRole("heading", { name: "常见误区" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "放到当前项目里怎么用" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "真实案例" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "面试怎么说" })).toBeInTheDocument();
});

test("switches lesson explanation modes and shows prerequisite rescue guidance", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));
  await user.click(screen.getByRole("button", { name: "工程版" }));

  expect(screen.getByText("系统视角")).toBeInTheDocument();
  expect(screen.getByText("如果你现在看不懂")).toBeInTheDocument();
});

test("shows an on-this-page table of contents for the selected lesson", async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));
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

  render(<App />);

  await user.click(screen.getByRole("button", { name: "阶段学习包" }));
  expect(await screen.findByText("岗位覆盖")).toBeInTheDocument();
  expect(screen.getByText("JD 高频关键词")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "标记为已完成" }));

  expect(screen.getByText(/已覆盖 1\/6/)).toBeInTheDocument();
});
