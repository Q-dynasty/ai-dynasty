import { useState } from "react";

export function RecoveryNotice({ recovery, onDismiss }) {
  if (!recovery?.recoveryCode) return null;
  return (
    <div className="confirm-box" role="region" aria-label="保存账号恢复码">
      <strong>请立即保存新的账号恢复码</strong>
      <p>
        恢复码只在这次操作后展示，不会保存在本地学习备份中。它能重置账号密码，请离线保管，不要放进作业或笔记。
      </p>
      <code className="recovery-code">{recovery.recoveryCode}</code>
      <p>
        有效期至{" "}
        {new Date(recovery.recoveryExpires).toLocaleDateString("zh-CN")}
        。使用后会失效并生成新码，任何旧码都不能继续使用。
      </p>
      <button className="secondary-button" onClick={onDismiss}>
        我已保存，隐藏恢复码
      </button>
    </div>
  );
}

export function RecoveryForm({ busy, onRecover }) {
  const [username, setUsername] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  return (
    <details className="setup-guide">
      <summary>忘记密码？使用已保存的恢复码</summary>
      <p>
        需要账号名与此前保存的有效恢复码。重置后所有设备都会退出，学习记录保留。不提供邮箱找回。
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRecover({ username, recoveryCode, newPassword }, () => {
            setRecoveryCode("");
            setNewPassword("");
          });
        }}
      >
        <div className="form-grid">
          <label className="field">
            <span>恢复账号名</span>
            <input
              autoComplete="username"
              required
              pattern="[A-Za-z0-9_-]{3,32}"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label className="field">
            <span>账号恢复码</span>
            <input
              type="password"
              autoComplete="off"
              required
              pattern="[a-f0-9]{64}"
              maxLength={64}
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value.trim())}
            />
          </label>
          <label className="field field-full">
            <span>恢复后的新密码</span>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={15}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
        </div>
        <div className="action-row">
          <button className="secondary-button" disabled={busy}>
            重置密码并退出所有设备
          </button>
        </div>
      </form>
    </details>
  );
}

export default function AccountSecurity({
  busy,
  username,
  onChange,
  onDelete,
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmUsername, setConfirmUsername] = useState("");
  const [deleting, setDeleting] = useState(false);
  const clear = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmUsername("");
    setDeleting(false);
  };
  return (
    <details className="setup-guide">
      <summary>账号安全与注销</summary>
      <p>修改密码需要当前密码，成功后所有设备退出，并生成新的恢复码。</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onChange({ currentPassword, newPassword }, clear);
        }}
      >
        <div className="form-grid">
          <label className="field">
            <span>当前密码</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              minLength={12}
              maxLength={128}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </label>
          <label className="field">
            <span>新密码（至少 15 个字符）</span>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={15}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
        </div>
        <div className="action-row">
          <button className="secondary-button" disabled={busy}>
            修改密码并退出所有设备
          </button>
          <button
            className="ghost-button"
            type="button"
            disabled={busy}
            onClick={() => setDeleting(true)}
          >
            注销本站账号
          </button>
        </div>
      </form>
      {deleting && (
        <div className="confirm-box">
          <p>
            注销会删除本站服务器中的账号、所有会话和该账号的云端学习记录，不能在网站内撤销。本设备记录与已下载备份不会删除。请先导出备份，再输入当前密码和账号名{" "}
            {username} 确认。
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onDelete({ currentPassword, confirmUsername }, clear);
            }}
          >
            <label className="field">
              <span>输入账号名确认注销</span>
              <input
                required
                value={confirmUsername}
                onChange={(e) => setConfirmUsername(e.target.value)}
                autoComplete="off"
              />
            </label>
            <div className="action-row">
              <button
                className="secondary-button"
                disabled={
                  busy ||
                  confirmUsername !== username ||
                  currentPassword.length < 12
                }
              >
                确认永久注销账号
              </button>
              <button
                type="button"
                className="ghost-button"
                onClick={() => setDeleting(false)}
              >
                保留账号
              </button>
            </div>
          </form>
        </div>
      )}
    </details>
  );
}
