// 只在已认证管理员的账号服务路由中调用；不返回学习内容或凭证。
export function adminOperations(db, now) {
  function record(actor, action, target) {
    db.prepare(
      "INSERT INTO audit(at,actor_username,action,target_username) VALUES (?,?,?,?)",
    ).run(new Date(now()).toISOString(), actor, action, target);
  }
  return {
    record,
    list(after = 0) {
      const rows = db
        .prepare(
          "SELECT id,username,role,disabled,course_access AS courseAccess FROM users WHERE id>? ORDER BY id LIMIT 26",
        )
        .all(after);
      const users = rows
        .slice(0, 25)
        .map((user) => ({ ...user, disabled: Boolean(user.disabled), courseAccess: Boolean(user.courseAccess || user.role === "admin") }));
      return { users, nextCursor: rows.length > 25 ? users.at(-1).id : null };
    },
    audit: () =>
      db
        .prepare(
          "SELECT id,at,actor_username,action,target_username FROM audit ORDER BY id DESC LIMIT 50",
        )
        .all(),
    change(actor, targetId, action) {
      const target = db
        .prepare("SELECT id,username,role,disabled FROM users WHERE id=?")
        .get(targetId);
      if (!target) return { status: 404, message: "目标账号不存在。" };
      if (target.id === actor.user_id)
        return {
          status: 400,
          message: "请使用自己的账号安全入口操作，管理端不能停用自己。",
        };
      // 网页管理不能修改管理员账号，避免普通管理操作扩大权限边界。
      if (target.role === "admin")
        return {
          status: 403,
          message: "管理员账号仅可通过受控服务器运维流程管理。",
        };
      db.exec("BEGIN IMMEDIATE");
      try {
        if (action === "disable" || action === "enable")
          db.prepare("UPDATE users SET disabled=? WHERE id=?").run(
            action === "disable" ? 1 : 0,
            targetId,
          );
        if (action === "grant-course" || action === "revoke-course")
          db.prepare("UPDATE users SET course_access=? WHERE id=?").run(action === "grant-course" ? 1 : 0, targetId);
        else db.prepare("DELETE FROM sessions WHERE user_id=?").run(targetId);
        record(actor.username, action, target.username);
        db.exec("COMMIT");
        return { ok: true };
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
