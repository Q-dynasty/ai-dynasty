import { useState } from "react";
const actions = {
  "grant-course": "开通课程",
  "revoke-course": "收回课程权限",
  disable: "停用账号",
  enable: "恢复账号",
  "revoke-sessions": "撤销登录会话",
};
export default function AdminPanel({ api }) {
  const [users, setUsers] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [entries, setEntries] = useState([]);
  const [pending, setPending] = useState(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    "只有管理员可以读取账号列表和执行管理操作。",
  );
  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function load(after = 0) {
    const data = await api(`admin/users?after=${after}`);
    setUsers((previous) => (after ? [...previous, ...data.users] : data.users));
    setNextCursor(data.nextCursor);
    setMessage("账号列表已更新。停用会使目标账号的现有会话立即失效。");
  }
  return (
    <details className="setup-guide">
      <summary>管理员工作台</summary>
      <p className="muted-text">
        此处仅展示账号与状态，不读取学员作业、笔记或密码。管理员角色由服务器运维命令指定。
      </p>
      <p role="status">{message}</p>
      <div className="action-row">
        <button
          className="secondary-button"
          disabled={busy}
          onClick={() => run(() => load())}
        >
          读取账号列表
        </button>
        <button
          className="secondary-button"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const data = await api("admin/audit");
              setEntries(data.entries);
              setMessage("已读取最近 50 条管理记录。");
            })
          }
        >
          读取管理操作记录
        </button>
      </div>
      <div className="record-list">
        {users.map((user) => (
          <article className="mini-card" key={user.id}>
            <strong>{user.username}</strong>
            <span>
              {user.role === "admin" ? "管理员" : "学习者"} ·{" "}
              {user.disabled ? "已停用" : "已启用"} · {user.courseAccess ? "课程已开通" : "课程未开通"}
            </span>
            {user.role !== "admin" && (
              <div className="action-row">
                <button className="secondary-button" disabled={busy} onClick={() => {
                  setPassword("");
                  setPending({ user, action: user.courseAccess ? "revoke-course" : "grant-course" });
                }}>{user.courseAccess ? "收回课程权限" : "开通课程"} {user.username}</button>
                <button
                  className="secondary-button"
                  disabled={busy}
                  onClick={() => {
                    setPassword("");
                    setPending({
                      user,
                      action: user.disabled ? "enable" : "disable",
                    });
                  }}
                >
                  {user.disabled ? "恢复" : "停用"} {user.username}
                </button>
                <button
                  className="ghost-button"
                  disabled={busy}
                  onClick={() => {
                    setPassword("");
                    setPending({ user, action: "revoke-sessions" });
                  }}
                >
                  撤销 {user.username} 的会话
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {nextCursor !== null && (
        <button
          className="ghost-button"
          disabled={busy}
          onClick={() => run(() => load(nextCursor))}
        >
          加载更多账号
        </button>
      )}
      {pending && (
        <div className="confirm-box">
          <p>
            确认对 {pending.user.username} 执行“{actions[pending.action]}
            ”？账号学习记录会保留。该操作会记录管理员、目标账号、动作和时间。
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                await api("admin/update", "POST", {
                  targetId: pending.user.id,
                  action: pending.action,
                  currentPassword: password,
                });
                setPassword("");
                setPending(null);
                await load();
                setMessage("管理操作已完成并记录。");
              });
            }}
          >
            <label className="field">
              <span>管理员当前密码</span>
              <input
                type="password"
                required
                minLength={12}
                maxLength={128}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <div className="action-row">
              <button className="primary-button" disabled={busy}>
                确认执行管理操作
              </button>
              <button
                type="button"
                className="ghost-button"
                disabled={busy}
                onClick={() => {
                  setPending(null);
                  setPassword("");
                }}
              >
                取消管理操作
              </button>
            </div>
          </form>
        </div>
      )}
      {entries.length > 0 && (
        <div className="record-list" aria-label="最近管理操作">
          {entries.map((entry) => (
            <article className="mini-card" key={entry.id}>
              <strong>
                {actions[entry.action] ||
                  (entry.action === "grant-admin"
                    ? "授予管理员"
                    : entry.action === "revoke-admin"
                      ? "撤销管理员"
                      : entry.action)}
              </strong>
              <span>
                {entry.actor_username} → {entry.target_username} ·{" "}
                {new Date(entry.at).toLocaleString("zh-CN")}
              </span>
            </article>
          ))}
        </div>
      )}
    </details>
  );
}
