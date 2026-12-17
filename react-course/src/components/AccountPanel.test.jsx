import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AccountPanel from "./AccountPanel";
import { createDefaultState } from "../utils/learningState";
function reply(data, status = 200) {
  return Promise.resolve({
    ok: status < 400,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => data,
  });
}

test("unavailable accounts leave local learning usable and unchanged", async () => {
  globalThis.fetch.mockImplementation(() =>
    reply(
      { enabled: false, error: "本站尚未启用账号服务，可继续本地学习。" },
      503,
    ),
  );
  const update = vi.fn();
  const user = userEvent.setup();
  render(<AccountPanel state={createDefaultState()} update={update} />);
  await user.click(screen.getByRole("button", { name: "连接本站账号服务" }));
  expect(screen.getByRole("status")).toHaveTextContent("可继续本地学习");
  expect(update).not.toHaveBeenCalled();
});

test("upload requires a read and explicit confirmation, then handles version conflicts", async () => {
  const state = createDefaultState();
  state.notes = "只在确认后上传的笔记";
  let conflict = false;
  globalThis.fetch.mockImplementation((url, options) => {
    if (url.endsWith("/session"))
      return reply({
        enabled: true,
        user: { username: "alice" },
        csrf: "fixture-csrf",
      });
    if (options.method === "GET") return reply({ data: null, revision: 0 });
    return conflict
      ? reply(
          { error: "其他设备已更新记录，请重新读取云端版本后再保存。" },
          409,
        )
      : reply({ revision: 1 });
  });
  const user = userEvent.setup();
  render(<AccountPanel state={state} update={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: "连接本站账号服务" }));
  expect(
    screen.queryByRole("button", { name: "用本地记录更新云端" }),
  ).toBeNull();
  await user.click(screen.getByRole("button", { name: "读取云端版本" }));
  await user.click(screen.getByRole("button", { name: "用本地记录更新云端" }));
  expect(
    globalThis.fetch.mock.calls.filter(
      ([, options]) => options.method === "PUT",
    ),
  ).toHaveLength(0);
  await user.click(screen.getByRole("button", { name: "确认上传" }));
  const upload = globalThis.fetch.mock.calls.find(
    ([, options]) => options.method === "PUT",
  )[1];
  expect(JSON.parse(upload.body)).toEqual({ data: state, revision: 0 });
  expect(upload.headers["X-CSRF-Token"]).toBe("fixture-csrf");
  expect(screen.getByRole("status")).toHaveTextContent("已保存云端版本");
  conflict = true;
  await user.click(screen.getByRole("button", { name: "用本地记录更新云端" }));
  await user.click(screen.getByRole("button", { name: "确认上传" }));
  expect(screen.getByRole("status")).toHaveTextContent("其他设备已更新");
  expect(
    screen.queryByRole("button", { name: "用本地记录更新云端" }),
  ).toBeNull();
});

test("cloud recovery previews before replacing local data and can be cancelled", async () => {
  const remote = createDefaultState();
  remote.notes = "云端笔记";
  globalThis.fetch.mockImplementation((url) =>
    reply(
      url.endsWith("/session")
        ? { enabled: true, user: { username: "alice" }, csrf: "fixture-csrf" }
        : { data: remote, revision: 2 },
    ),
  );
  const update = vi.fn();
  const user = userEvent.setup();
  render(<AccountPanel state={createDefaultState()} update={update} />);
  await user.click(screen.getByRole("button", { name: "连接本站账号服务" }));
  await user.click(screen.getByRole("button", { name: "读取云端版本" }));
  await user.click(screen.getByRole("button", { name: "用云端记录恢复本机" }));
  expect(update).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "取消同步" }));
  expect(update).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "用云端记录恢复本机" }));
  await user.click(screen.getByRole("button", { name: "确认恢复" }));
  expect(update.mock.calls[0][0]({ view: "hub" })).toMatchObject({
    notes: "云端笔记",
    view: "hub",
  });
});

const fixtureRecovery = {
  recoveryCode: "c".repeat(64),
  recoveryExpires: Date.now() + 86400000,
};
async function connectPanel(user) {
  await user.click(screen.getByRole("button", { name: "连接本站账号服务" }));
}

test("password change requires the current password and reveals a recovery code without changing local learning", async () => {
  globalThis.fetch.mockImplementation((url, options) =>
    reply(
      url.endsWith("/session")
        ? { enabled: true, user: { username: "alice" }, csrf: "fixture-csrf" }
        : { ok: true, ...fixtureRecovery },
    ),
  );
  const user = userEvent.setup();
  const update = vi.fn();
  render(<AccountPanel state={createDefaultState()} update={update} />);
  await connectPanel(user);
  await user.click(screen.getByText("账号安全与注销", { exact: true }));
  await user.type(screen.getByLabelText("当前密码"), "fixture-old-password");
  await user.type(
    screen.getByLabelText("新密码（至少 15 个字符）"),
    "fixture-new-password",
  );
  await user.click(
    screen.getByRole("button", { name: "修改密码并退出所有设备" }),
  );
  const change = globalThis.fetch.mock.calls.find(([url]) =>
    url.endsWith("/password"),
  )[1];
  expect(JSON.parse(change.body)).toEqual({
    currentPassword: "fixture-old-password",
    newPassword: "fixture-new-password",
  });
  expect(screen.getByRole("status")).toHaveTextContent("所有设备已退出");
  expect(
    screen.getByRole("region", { name: "保存账号恢复码" }),
  ).toHaveTextContent(fixtureRecovery.recoveryCode);
  expect(update).not.toHaveBeenCalled();
  expect(localStorage.length).toBe(0);
  await user.click(
    screen.getByRole("button", { name: "我已保存，隐藏恢复码" }),
  );
  expect(screen.queryByText(fixtureRecovery.recoveryCode)).toBeNull();
});

test("recovery uses saved code and a new password, without automatically logging in", async () => {
  globalThis.fetch.mockImplementation((url) =>
    reply(
      url.endsWith("/session")
        ? { enabled: true, registration: true, user: null, csrf: "" }
        : { ok: true, ...fixtureRecovery },
    ),
  );
  const user = userEvent.setup();
  render(<AccountPanel state={createDefaultState()} update={vi.fn()} />);
  await connectPanel(user);
  await user.click(
    screen.getByText("忘记密码？使用已保存的恢复码", { exact: true }),
  );
  await user.type(screen.getByLabelText("恢复账号名"), "alice");
  await user.type(screen.getByLabelText("账号恢复码"), "a".repeat(64));
  await user.type(
    screen.getByLabelText("恢复后的新密码"),
    "fixture-new-password",
  );
  await user.click(
    screen.getByRole("button", { name: "重置密码并退出所有设备" }),
  );
  expect(screen.getByRole("status")).toHaveTextContent("密码已重置");
  expect(
    screen.getByRole("button", { name: "登录", exact: true }),
  ).toBeInTheDocument();
  expect(
    globalThis.fetch.mock.calls.find(([url]) => url.endsWith("/recover")),
  ).toBeDefined();
});

test("account deletion requires username confirmation and preserves local learning", async () => {
  globalThis.fetch.mockImplementation((url) =>
    reply(
      url.endsWith("/session")
        ? { enabled: true, user: { username: "alice" }, csrf: "fixture-csrf" }
        : { ok: true },
    ),
  );
  const user = userEvent.setup();
  const update = vi.fn();
  render(<AccountPanel state={createDefaultState()} update={update} />);
  await connectPanel(user);
  await user.click(screen.getByText("账号安全与注销", { exact: true }));
  await user.type(screen.getByLabelText("当前密码"), "fixture-old-password");
  await user.click(
    screen.getByRole("button", { name: "注销本站账号", exact: true }),
  );
  expect(
    screen.getByRole("button", { name: "确认永久注销账号" }),
  ).toBeDisabled();
  expect(
    globalThis.fetch.mock.calls.some(([url]) =>
      url.endsWith("/delete-account"),
    ),
  ).toBe(false);
  await user.type(screen.getByLabelText("输入账号名确认注销"), "alice");
  await user.click(screen.getByRole("button", { name: "确认永久注销账号" }));
  expect(screen.getByRole("status")).toHaveTextContent(
    "本设备的学习记录仍保留",
  );
  expect(update).not.toHaveBeenCalled();
});

test("invalid login leaves the login form available for correction", async () => {
  globalThis.fetch.mockImplementation((url) =>
    url.endsWith("/session")
      ? reply({ enabled: true, user: null })
      : reply({ error: "账号或密码不正确。" }, 401),
  );
  const user = userEvent.setup();
  render(<AccountPanel state={createDefaultState()} update={vi.fn()} />);
  await connectPanel(user);
  await user.type(screen.getByLabelText("账号名"), "alice");
  await user.type(
    screen.getByLabelText("密码（12–128 个字符）"),
    "fixture-bad-password",
  );
  await user.click(screen.getByRole("button", { name: "登录", exact: true }));
  expect(screen.getByRole("status")).toHaveTextContent("账号或密码不正确");
  expect(screen.getByLabelText("账号名")).toHaveValue("alice");
});
