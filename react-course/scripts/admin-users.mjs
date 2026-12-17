// 本机受控运维入口，不提供网页提权 API。仅对已有账号授权或撤权。
import { DatabaseSync } from "node:sqlite";
import { lstat, realpath } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { accountSchemaVersion } from "../server/accounts.mjs";
export async function setAdminRole(directory, username, role) {
  if (
    !directory ||
    !/^[a-zA-Z0-9_-]{3,32}$/.test(username || "") ||
    !["admin", "learner"].includes(role)
  )
    throw new Error("参数无效。");
  const file = join(await realpath(directory), "accounts.sqlite");
  const info = await lstat(file);
  if (!info.isFile() || info.isSymbolicLink()) throw new Error("数据库无效。");
  const db = new DatabaseSync(file);
  try {
    if (db.prepare("PRAGMA user_version").get().user_version !== accountSchemaVersion)
      throw new Error("请先使用当前版本启动账号服务以完成数据库升级。");
    db.exec("PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
    try {
      const user = db
        .prepare("SELECT * FROM users WHERE username=?")
        .get(username.toLowerCase());
      if (!user || user.disabled) throw new Error("账号不存在或已停用。");
      if (user.role === role) {
        db.exec("COMMIT");
        return false;
      }
      if (
        role === "learner" &&
        db
          .prepare(
            "SELECT count(*) AS count FROM users WHERE role='admin' AND disabled=0",
          )
          .get().count <= 1
      )
        throw new Error("不能撤销最后一个启用的管理员。");
      db.prepare("UPDATE users SET role=? WHERE id=?").run(role, user.id);
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
      db.prepare(
        "INSERT INTO audit(at,actor_username,action,target_username) VALUES (?,?,?,?)",
      ).run(
        new Date().toISOString(),
        "local-operator",
        role === "admin" ? "grant-admin" : "revoke-admin",
        user.username,
      );
      db.exec("COMMIT");
      return true;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  } finally {
    db.close();
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [action, username] = process.argv.slice(2);
  if (!["grant", "revoke"].includes(action) || process.argv.length !== 4) {
    console.error(
      "用法：DATA_DIR=绝对目录 node scripts/admin-users.mjs grant|revoke 已有账号名",
    );
    process.exitCode = 1;
  } else
    setAdminRole(
      process.env.DATA_DIR,
      username,
      action === "grant" ? "admin" : "learner",
    )
      .then((changed) =>
        console.log(
          changed
            ? "权限已更新，相关会话已撤销；请重新登录。"
            : "权限已是目标状态。",
        ),
      )
      .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
      });
}
