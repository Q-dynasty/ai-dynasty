import { membersOnly } from "#course-edition";
import AdminPanel from "./AdminPanel";
import { useState } from "react";
import { assetUrl } from "../utils/assets";
import AccountSecurity, {
  RecoveryForm,
  RecoveryNotice,
} from "./AccountSecurity";
import { isLearningState } from "../utils/learningState";

export default function AccountPanel({ state, update }) {
  const [session, setSession] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [message, setMessage] = useState(
    "可选：登录后手动保存或读取本站服务器中的学习记录。",
  );
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remote, setRemote] = useState(null);
  const [confirm, setConfirm] = useState("");
  async function api(path, method = "GET", body) {
    let response;
    try {
      response = await fetch(assetUrl(`api/${path}`), {
        method,
        credentials: "same-origin",
        signal: AbortSignal.timeout(15000),
        headers: {
          "Content-Type": "application/json",
          ...(session?.csrf ? { "X-CSRF-Token": session.csrf } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
    } catch {
      throw new Error("无法连接账号服务，本地学习记录未改变。");
    }
    if (!response.headers?.get("content-type")?.includes("application/json"))
      throw new Error("本站尚未启用账号服务，可继续本地学习。");
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 409) {
        setRemote(null);
        setConfirm("");
      }
      if (
        response.status === 401 &&
        !["login", "register", "recover"].includes(path)
      ) {
        setSession(null);
        setRemote(null);
        setConfirm("");
      }
      throw new Error(data.error || "请求失败，请重试。");
    }
    return data;
  }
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
  async function connect() {
    const data = await api("session");
    setSession(data);
    setRemote(null);
    setConfirm("");
    setMessage(
      data.user
        ? `已登录 ${data.user.username}。请先读取云端版本，再选择保存方向。`
        : "账号由本站管理，密码至少 12 个字符。",
    );
  }
  async function authenticate(path) {
    const data = await api(path, "POST", { username, password });
    setPassword("");
    setSession({
      enabled: data.enabled,
      registration: data.registration,
      user: data.user,
      csrf: data.csrf,
    });
    setRecovery(
      data.recoveryCode
        ? {
            recoveryCode: data.recoveryCode,
            recoveryExpires: data.recoveryExpires,
          }
        : null,
    );
    setRemote(null);
    setConfirm("");
    setMessage("已登录。登录不会自动覆盖或上传本地记录。");
  }
  async function readRemote() {
    const data = await api("progress");
    if (
      !Number.isSafeInteger(data.revision) ||
      data.revision < 0 ||
      (data.data !== null && !isLearningState(data.data))
    )
      throw new Error("服务器学习记录格式不匹配，本地记录未改变。");
    setRemote(data);
    setConfirm("");
    setMessage(
      data.data
        ? `云端版本 ${data.revision}：${data.data.progress.completedLessonIds.length} 个课时已读完。请选择同步方向。`
        : "账号尚无云端记录，可以保存本地版本。",
    );
  }
  return (
    <section className="card account-panel">
      <span className="eyebrow">ACCOUNT & SERVER BACKUP</span>
      <h3>账号与跨设备记录</h3>
      <p className="muted-text">
        同步由你发起，登录不会自动传输作业、笔记或替换当前进度。共享设备退出后请自行处理本地备份和记录。
      </p>
      <p role="status">{message}</p>
      <RecoveryNotice recovery={recovery} onDismiss={() => setRecovery(null)} />
      {!session ? (
        <button
          className="secondary-button"
          disabled={busy}
          onClick={() => run(connect)}
        >
          连接本站账号服务
        </button>
      ) : !session.user ? (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(() => authenticate("login"));
            }}
          >
            <div className="form-grid">
              <label className="field">
                <span>账号名</span>
                <input
                  autoComplete="username"
                  required
                  minLength={3}
                  maxLength={32}
                  pattern="[A-Za-z0-9_-]+"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </label>
              <label className="field">
                <span>密码（12–128 个字符）</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={12}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            </div>
            <div className="action-row">
              <button className="primary-button" disabled={busy}>
                登录
              </button>
              {session.registration && (
                <button
                  type="button"
                  className="secondary-button"
                  disabled={
                    busy ||
                    !/^[A-Za-z0-9_-]{3,32}$/.test(username) ||
                    password.length < 15
                  }
                  onClick={() => run(() => authenticate("register"))}
                >
                  注册本站账号
                </button>
              )}
            </div>
            <p className="muted-text">
              新注册密码至少 15 个字符。已有账号可继续使用原密码登录。
            </p>
          </form>
          <RecoveryForm
            busy={busy}
            onRecover={(body, clear) =>
              run(async () => {
                const result = await api("recover", "POST", body);
                clear();
                setPassword("");
                setSession({
                  enabled: true,
                  registration: session.registration,
                  user: null,
                  csrf: "",
                });
                setRemote(null);
                setConfirm("");
                setRecovery(result);
                setMessage(
                  "密码已重置，所有设备已退出。请保存新恢复码，再用新密码登录。",
                );
              })
            }
          />
        </>
      ) : (
        <>
          <p>
            当前账号：<strong>{session.user.username}</strong>
            {membersOnly && (session.user.courseAccess ? " · 课程已开通" : " · 需要管理员开通课程")}
          </p>
          <div className="action-row">
            <button
              className="secondary-button"
              disabled={busy}
              onClick={() => run(readRemote)}
            >
              读取云端版本
            </button>
            <button
              className="ghost-button"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await api("logout", "POST", {});
                  setSession(null);
                  setRecovery(null);
                  setRemote(null);
                  setConfirm("");
                  setMessage("已退出，当前设备的本地记录仍保留。");
                })
              }
            >
              退出账号
            </button>
          </div>
          {session.user.role === "admin" && <AdminPanel api={api} />}
          <AccountSecurity
            busy={busy}
            username={session.user.username}
            onChange={(body, clear) =>
              run(async () => {
                const result = await api("password", "POST", body);
                clear();
                setPassword("");
                setRecovery(result);
                setSession({
                  enabled: true,
                  registration: session.registration,
                  user: null,
                  csrf: "",
                });
                setRemote(null);
                setConfirm("");
                setMessage(
                  "密码已修改，所有设备已退出。请保存新恢复码并重新登录。",
                );
              })
            }
            onDelete={(body, clear) =>
              run(async () => {
                await api("delete-account", "POST", body);
                clear();
                setPassword("");
                setRecovery(null);
                setSession(null);
                setRemote(null);
                setConfirm("");
                setMessage(
                  "本站账号和云端学习记录已注销，本设备的学习记录仍保留。",
                );
              })
            }
          />
          {remote && (
            <div className="action-row">
              <button
                className="secondary-button"
                disabled={busy}
                onClick={() => setConfirm("upload")}
              >
                用本地记录更新云端
              </button>
              {remote.data && (
                <button
                  className="secondary-button"
                  disabled={busy}
                  onClick={() => setConfirm("download")}
                >
                  用云端记录恢复本机
                </button>
              )}
            </div>
          )}
          {confirm && (
            <div className="confirm-box">
              <p>
                {confirm === "upload"
                  ? "确认将当前课时、作业、实验、自测、笔记和问题清单发送给本站服务器，并替换账号的云端版本？"
                  : "确认用刚读取的云端记录替换当前设备的本地记录？建议先在下方导出本地备份。"}
              </p>
              <button
                className="primary-button"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    if (confirm === "upload") {
                      const saved = await api("progress", "PUT", {
                        data: state,
                        revision: remote.revision,
                      });
                      setRemote({ ...saved, data: state });
                      setMessage(
                        "已保存云端版本。其他设备需登录并手动读取恢复。",
                      );
                    } else {
                      update((s) => ({ ...remote.data, view: s.view }));
                      setMessage(
                        "已恢复云端记录，请确认本地存储没有出现失败提示。",
                      );
                    }
                    setConfirm("");
                  })
                }
              >
                确认{confirm === "upload" ? "上传" : "恢复"}
              </button>{" "}
              <button
                className="ghost-button"
                disabled={busy}
                onClick={() => setConfirm("")}
              >
                取消同步
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
