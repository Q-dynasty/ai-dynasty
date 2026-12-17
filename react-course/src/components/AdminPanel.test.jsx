import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import AdminPanel from "./AdminPanel";

test("admin action needs an explicit target and password confirmation before sending", async () => {
  const api = vi.fn(async (path) =>
    path.startsWith("admin/users")
      ? {
          users: [
            { id: 2, username: "student", role: "learner", disabled: false },
          ],
          nextCursor: null,
        }
      : { ok: true },
  );
  const user = userEvent.setup();
  render(<AdminPanel api={api} />);
  await user.click(screen.getByText("管理员工作台", { exact: true }));
  await user.click(screen.getByRole("button", { name: "读取账号列表" }));
  await user.click(screen.getByRole("button", { name: "停用 student" }));
  expect(api.mock.calls.some(([path]) => path === "admin/update")).toBe(false);
  await user.type(
    screen.getByLabelText("管理员当前密码"),
    "fixture-admin-password",
  );
  await user.click(screen.getByRole("button", { name: "确认执行管理操作" }));
  expect(api).toHaveBeenCalledWith("admin/update", "POST", {
    targetId: 2,
    action: "disable",
    currentPassword: "fixture-admin-password",
  });
  expect(screen.getByRole("status")).toHaveTextContent("已完成并记录");
});

test("cancelling admin action does not modify the target account", async () => {
  const api = vi.fn(async () => ({
    users: [{ id: 2, username: "student", role: "learner", disabled: true }],
    nextCursor: null,
  }));
  const user = userEvent.setup();
  render(<AdminPanel api={api} />);
  await user.click(screen.getByText("管理员工作台", { exact: true }));
  await user.click(screen.getByRole("button", { name: "读取账号列表" }));
  await user.click(screen.getByRole("button", { name: "恢复 student" }));
  await user.click(screen.getByRole("button", { name: "取消管理操作" }));
  expect(api.mock.calls).toHaveLength(1);
  expect(screen.queryByLabelText("管理员当前密码")).toBeNull();
});
