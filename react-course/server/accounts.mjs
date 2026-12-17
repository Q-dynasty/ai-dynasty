import { adminOperations } from "./admin.mjs";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  createHash,
  scrypt as derive,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { mkdir, chmod, realpath, stat, lstat } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import {
  isLearningState,
  createDefaultState,
} from "../src/utils/learningState.js";
const scrypt = promisify(derive);
const token = () => randomBytes(32).toString("hex");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const sessionSeconds = 24 * 60 * 60;
export const accountSchemaVersion = 3;
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function createAccounts({
  directory,
  staticRoot,
  origin,
  registration = false,
  now = Date.now,
}) {
  const parsed = new URL(origin);
  if (
    parsed.origin !== origin ||
    (parsed.protocol !== "https:" &&
      !(
        parsed.protocol === "http:" &&
        ["127.0.0.1", "localhost", "[::1]"].includes(parsed.hostname)
      ))
  )
    throw new Error("PUBLIC_ORIGIN 必须是完整 HTTPS 来源；HTTP 仅限本机测试。");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const actualDir = await realpath(directory);
  const actualRoot = await realpath(staticRoot);
  const location = relative(actualRoot, actualDir);
  if (
    !location ||
    (location !== ".." &&
      !location.startsWith(".." + sep) &&
      !isAbsolute(location))
  )
    throw new Error("账号数据目录必须位于静态产物之外。");
  if (process.platform !== "win32" && (await stat(actualDir)).mode & 0o077)
    throw new Error("DATA_DIR 必须是仅当前用户可访问的目录（权限 700）。");
  const dbPath = resolve(actualDir, "accounts.sqlite");
  try {
    if ((await lstat(dbPath)).isSymbolicLink())
      throw new Error("数据库不能是符号链接。");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const db = new DatabaseSync(dbPath);
  await chmod(dbPath, 0o600);
  const schemaVersion = db.prepare("PRAGMA user_version").get().user_version;
  if (schemaVersion > accountSchemaVersion) {
    db.close();
    throw new Error("数据库版本高于当前程序，请使用匹配版本。");
  }
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, csrf TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS progress(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, revision INTEGER NOT NULL, saved_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS limits(bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);`);
  db.exec("BEGIN IMMEDIATE");
  try {
    const columns = db
      .prepare("PRAGMA table_info(users)")
      .all()
      .map((column) => column.name);
    if (!columns.includes("recovery_hash"))
      db.exec("ALTER TABLE users ADD COLUMN recovery_hash TEXT");
    if (!columns.includes("recovery_expires"))
      db.exec("ALTER TABLE users ADD COLUMN recovery_expires INTEGER");
    if (!columns.includes("role"))
      db.exec(
        "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'learner'",
      );
    if (!columns.includes("course_access"))
      db.exec("ALTER TABLE users ADD COLUMN course_access INTEGER NOT NULL DEFAULT 0");
    if (!columns.includes("disabled"))
      db.exec(
        "ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0",
      );
    db.exec(
      "CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, at TEXT NOT NULL, actor_username TEXT NOT NULL, action TEXT NOT NULL, target_username TEXT NOT NULL)",
    );
    db.exec(`PRAGMA user_version=${accountSchemaVersion}; COMMIT`);
  } catch (error) {
    db.exec("ROLLBACK");
    db.close();
    throw error;
  }
  const admin = adminOperations(db, now);
  function validPassword(value, minimum = 15) {
    return (
      typeof value === "string" &&
      value.length >= minimum &&
      value.length <= 128
    );
  }
  function verifyRecovery(user, value) {
    const supplied = hash(
      typeof value === "string" && value.length <= 128 ? value : "",
    );
    return (
      timingSafeEqual(
        Buffer.from(supplied, "hex"),
        Buffer.from(user?.recovery_hash || hash("not-a-valid-code"), "hex"),
      ) && Boolean(user?.recovery_expires > now())
    );
  }
  function replaceCredentials(user, candidate, salt, expectedRecovery = null) {
    const recoveryCode = token();
    const recoveryExpires = now() + 365 * 24 * 60 * 60 * 1000;
    db.exec("BEGIN IMMEDIATE");
    try {
      const result =
        expectedRecovery === null
          ? db
              .prepare(
                "UPDATE users SET salt=?, password_hash=?, recovery_hash=?, recovery_expires=? WHERE id=? AND password_hash=? AND disabled=0",
              )
              .run(
                salt,
                candidate.toString("hex"),
                hash(recoveryCode),
                recoveryExpires,
                user.id,
                user.password_hash,
              )
          : db
              .prepare(
                "UPDATE users SET salt=?, password_hash=?, recovery_hash=?, recovery_expires=? WHERE id=? AND recovery_hash=? AND recovery_expires>? AND disabled=0",
              )
              .run(
                salt,
                candidate.toString("hex"),
                hash(recoveryCode),
                recoveryExpires,
                user.id,
                expectedRecovery,
                now(),
              );
      if (result.changes !== 1)
        throw new ApiError(409, "凭证已发生变化，请重新操作。");
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
      db.exec("COMMIT");
      return { recoveryCode, recoveryExpires };
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  let hashing = false;
  const dummySalt = randomBytes(16).toString("hex");
  async function passwordHash(password, salt) {
    if (hashing) throw new ApiError(429, "登录服务繁忙，请稍后重试。");
    hashing = true;
    try {
      return await scrypt(password, salt, 64, {
        N: 131072,
        r: 8,
        p: 1,
        maxmem: 256 * 1024 * 1024,
      });
    } finally {
      hashing = false;
    }
  }
  function rateLimit(req) {
    const time = now();
    db.prepare("DELETE FROM limits WHERE expires <= ?").run(time);
    const bucket = hash(req.socket.remoteAddress || "unknown");
    const entry = db
      .prepare("SELECT attempts FROM limits WHERE bucket=?")
      .get(bucket);
    if (entry?.attempts >= 10)
      throw new ApiError(429, "尝试过于频繁，请 15 分钟后再试。");
    db.prepare(
      "INSERT INTO limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=limits.attempts+1",
    ).run(bucket, time + 15 * 60 * 1000);
  }
  async function readBody(req) {
    if (
      !req.headers["content-type"]?.toLowerCase().startsWith("application/json")
    )
      throw new ApiError(415, "请求必须使用 JSON。");
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 2 * 1024 * 1024)
        throw new ApiError(413, "学习记录不能超过 2 MB。");
      chunks.push(chunk);
    }
    try {
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new Error();
      return body;
    } catch {
      throw new ApiError(400, "请求 JSON 无效。");
    }
  }
  function session(req) {
    const raw = (req.headers.cookie || "")
      .split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith("academy_session="))
      ?.slice(16);
    if (!raw || !/^[a-f0-9]{64}$/.test(raw)) return null;
    db.prepare("DELETE FROM sessions WHERE expires <= ?").run(now());
    return (
      db
        .prepare(
          "SELECT sessions.*, users.username, users.role, users.course_access FROM sessions JOIN users ON users.id=sessions.user_id WHERE token_hash=? AND users.disabled=0",
        )
        .get(hash(raw)) || null
    );
  }
  function cookie(res, value, base, age = sessionSeconds) {
    res.setHeader(
      "Set-Cookie",
      `academy_session=${value}; Path=${base}; Max-Age=${age}; HttpOnly; SameSite=Strict${parsed.protocol === "https:" ? "; Secure" : ""}`,
    );
  }
  function reply(res, status, data) {
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  }
  return {
    close: () => db.close(),
    requireCourse(req, res) {
      const current = session(req);
      if (current && (current.role === "admin" || current.course_access === 1)) return true;
      reply(res, current ? 403 : 401, { error: current ? "此账号尚未开通课程，请联系站点管理员。" : "请先在学习中心登录账号。" });
      return false;
    },
    async handle(req, res, route, base) {
      try {
        const path = route.slice(4);
        if (
          ![
            "session",
            "register",
            "login",
            "logout",
            "progress",
            "password",
            "recover",
            "delete-account",
            "admin/users",
            "admin/audit",
            "admin/update",
          ].includes(path)
        )
          throw new ApiError(404, "接口不存在。");
        const read = req.method === "GET";
        if (!read && !["POST", "PUT"].includes(req.method))
          throw new ApiError(405, "请求方法不支持。");
        if (!read && req.headers.origin !== origin)
          throw new ApiError(403, "请求来源不匹配，请从本站重新操作。");
        const current = session(req);
        if (path === "session" && read) {
          reply(res, 200, {
            enabled: true,
            registration,
            user: current
              ? { username: current.username, role: current.role, courseAccess: Boolean(current.course_access || current.role === "admin") }
              : null,
            csrf: current?.csrf || "",
          });
          return;
        }
        if (
          (path === "register" || path === "login") &&
          req.method === "POST"
        ) {
          if (path === "register" && !registration)
            throw new ApiError(403, "当前站点未开放注册。");
          rateLimit(req);
          const body = await readBody(req);
          if (
            typeof body.username !== "string" ||
            !/^[a-zA-Z0-9_-]{3,32}$/.test(body.username) ||
            typeof body.password !== "string" ||
            body.password.length < (path === "register" ? 15 : 12) ||
            body.password.length > 128
          )
            throw new ApiError(
              400,
              "账号需为 3–32 位字母、数字、下划线或连字符，登录密码需为 12–128 个字符，新注册密码至少 15 个字符。",
            );
          const username = body.username.toLowerCase();
          const user = db
            .prepare("SELECT * FROM users WHERE username=?")
            .get(username);
          const salt =
            path === "register"
              ? randomBytes(16).toString("hex")
              : user?.salt || dummySalt;
          const candidate = await passwordHash(body.password, salt);
          let userId;
          let recovery = {};
          if (path === "register") {
            if (user)
              throw new ApiError(409, "该账号无法注册，请更换账号或登录。");
            const recoveryCode = token();
            const recoveryExpires = now() + 365 * 24 * 60 * 60 * 1000;
            recovery = { recoveryCode, recoveryExpires };
            try {
              userId = Number(
                db
                  .prepare(
                    "INSERT INTO users(username,salt,password_hash,recovery_hash,recovery_expires) VALUES (?,?,?,?,?)",
                  )
                  .run(
                    username,
                    salt,
                    candidate.toString("hex"),
                    hash(recoveryCode),
                    recoveryExpires,
                  ).lastInsertRowid,
              );
            } catch (error) {
              if (String(error.code).includes("CONSTRAINT"))
                throw new ApiError(409, "该账号无法注册，请更换账号或登录。");
              throw error;
            }
          } else {
            if (
              !user ||
              user.disabled ||
              !timingSafeEqual(
                candidate,
                Buffer.from(user.password_hash, "hex"),
              )
            )
              throw new ApiError(401, "账号或密码不正确。");
            userId = user.id;
          }
          if (current)
            db.prepare("DELETE FROM sessions WHERE token_hash=?").run(
              current.token_hash,
            );
          db.prepare("DELETE FROM sessions WHERE expires <= ?").run(now());
          const raw = token();
          const csrf = token();
          db.prepare("INSERT INTO sessions VALUES (?,?,?,?)").run(
            hash(raw),
            userId,
            csrf,
            now() + sessionSeconds * 1000,
          );
          cookie(res, raw, base);
          reply(res, 200, {
            enabled: true,
            registration,
            user: {
              username,
              role: path === "register" ? "learner" : user.role,
              courseAccess: Boolean(user?.course_access || user?.role === "admin"),
            },
            csrf,
            ...recovery,
          });
          return;
        }
        if (path === "recover" && req.method === "POST") {
          rateLimit(req);
          const body = await readBody(req);
          if (
            typeof body.username !== "string" ||
            !/^[a-zA-Z0-9_-]{3,32}$/.test(body.username) ||
            !validPassword(body.newPassword)
          )
            throw new ApiError(
              400,
              "请填写账号、恢复码和 15–128 字符的新密码。",
            );
          const user = db
            .prepare("SELECT * FROM users WHERE username=?")
            .get(body.username.toLowerCase());
          if (!verifyRecovery(user, body.recoveryCode) || user.disabled)
            throw new ApiError(401, "账号或恢复码无效、过期或已使用。");
          const salt = randomBytes(16).toString("hex");
          const candidate = await passwordHash(body.newPassword, salt);
          const recovery = replaceCredentials(
            user,
            candidate,
            salt,
            user.recovery_hash,
          );
          cookie(res, "", base, 0);
          reply(res, 200, { ok: true, ...recovery });
          return;
        }
        if (!current) throw new ApiError(401, "请先登录。");
        if (!read && req.headers["x-csrf-token"] !== current.csrf)
          throw new ApiError(403, "登录凭证已更新，请刷新后重试。");
        if (
          ["password", "delete-account"].includes(path) &&
          req.method === "POST"
        ) {
          rateLimit(req);
          const body = await readBody(req);
          if (
            !validPassword(body.currentPassword, 12) ||
            (path === "password" && !validPassword(body.newPassword))
          )
            throw new ApiError(
              400,
              "请填写当前密码，新密码需为 15–128 个字符。",
            );
          const user = db
            .prepare("SELECT * FROM users WHERE id=?")
            .get(current.user_id);
          if (!user) throw new ApiError(401, "请重新登录。");
          const candidate = await passwordHash(body.currentPassword, user.salt);
          if (
            !db
              .prepare(
                "SELECT 1 FROM sessions WHERE token_hash=? AND expires>?",
              )
              .get(current.token_hash, now())
          )
            throw new ApiError(401, "请重新登录。");
          if (
            !timingSafeEqual(candidate, Buffer.from(user.password_hash, "hex"))
          )
            throw new ApiError(403, "当前密码不正确，记录未改变。");
          if (path === "delete-account") {
            if (
              user.role === "admin" &&
              db
                .prepare(
                  "SELECT count(*) AS count FROM users WHERE role='admin' AND disabled=0",
                )
                .get().count <= 1
            )
              throw new ApiError(
                409,
                "不能注销最后一个启用的管理员，请先通过运维流程指定其他管理员。",
              );
            if (body.confirmUsername !== user.username)
              throw new ApiError(400, "请输入准确账号名确认注销。");
            const deleted = db
              .prepare(
                "DELETE FROM users WHERE id=? AND password_hash=? AND disabled=0",
              )
              .run(user.id, user.password_hash);
            if (deleted.changes !== 1)
              throw new ApiError(409, "凭证已发生变化，请重新操作。");
            cookie(res, "", base, 0);
            reply(res, 200, { ok: true });
            return;
          }
          if (body.currentPassword === body.newPassword)
            throw new ApiError(400, "新密码应与当前密码不同。");
          const salt = randomBytes(16).toString("hex");
          const next = await passwordHash(body.newPassword, salt);
          const recovery = replaceCredentials(user, next, salt);
          cookie(res, "", base, 0);
          reply(res, 200, { ok: true, ...recovery });
          return;
        }
        if (path.startsWith("admin/")) {
          if (current.role !== "admin")
            throw new ApiError(403, "此操作需要管理员权限。");
          if (path === "admin/users" && read) {
            const raw =
              new URL(req.url, origin).searchParams.get("after") || "0";
            if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)))
              throw new ApiError(400, "分页参数无效。");
            reply(res, 200, admin.list(Number(raw)));
            return;
          }
          if (path === "admin/audit" && read) {
            reply(res, 200, { entries: admin.audit() });
            return;
          }
          if (path !== "admin/update" || req.method !== "POST")
            throw new ApiError(405, "请求方法不支持。");
          rateLimit(req);
          const body = await readBody(req);
          if (
            !Number.isSafeInteger(body.targetId) ||
            body.targetId < 1 ||
            !["disable", "enable", "revoke-sessions", "grant-course", "revoke-course"].includes(body.action) ||
            !validPassword(body.currentPassword, 12)
          )
            throw new ApiError(
              400,
              "请提供目标账号、有效操作和管理员当前密码。",
            );
          const actor = db
            .prepare(
              "SELECT * FROM users WHERE id=? AND role='admin' AND disabled=0",
            )
            .get(current.user_id);
          if (!actor) throw new ApiError(403, "管理员权限已更新，请重新登录。");
          const candidate = await passwordHash(
            body.currentPassword,
            actor.salt,
          );
          const live = session(req);
          if (!live || live.role !== "admin")
            throw new ApiError(403, "管理员会话已失效。");
          const latest = db
            .prepare("SELECT password_hash FROM users WHERE id=?")
            .get(current.user_id);
          if (
            !latest ||
            !timingSafeEqual(
              candidate,
              Buffer.from(latest.password_hash, "hex"),
            )
          )
            throw new ApiError(403, "管理员密码不正确，未执行操作。");
          const result = admin.change(current, body.targetId, body.action);
          if (!result.ok) throw new ApiError(result.status, result.message);
          reply(res, 200, { ok: true });
          return;
        }
        if (path === "logout" && req.method === "POST") {
          db.prepare("DELETE FROM sessions WHERE token_hash=?").run(
            current.token_hash,
          );
          cookie(res, "", base, 0);
          reply(res, 200, { ok: true });
          return;
        }
        if (path === "progress" && read) {
          const row = db
            .prepare("SELECT * FROM progress WHERE user_id=?")
            .get(current.user_id);
          reply(res, 200, {
            data: row ? JSON.parse(row.data) : null,
            revision: row?.revision || 0,
            savedAt: row?.saved_at || "",
          });
          return;
        }
        if (path === "progress" && req.method === "PUT") {
          const body = await readBody(req);
          if (
            !isLearningState(body.data) ||
            !Number.isSafeInteger(body.revision) ||
            body.revision < 0
          )
            throw new ApiError(400, "学习数据格式不匹配，记录未改变。");
          if (!session(req))
            throw new ApiError(401, "登录状态已更新，请重新登录。");
          const cleaned = Object.fromEntries(
            Object.keys(createDefaultState()).map((key) => [
              key,
              body.data[key],
            ]),
          );
          const savedAt = new Date(now()).toISOString();
          db.exec("BEGIN IMMEDIATE");
          try {
            const row = db
              .prepare("SELECT revision FROM progress WHERE user_id=?")
              .get(current.user_id);
            if ((row?.revision || 0) !== body.revision)
              throw new ApiError(
                409,
                "其他设备已更新记录，请重新读取云端版本后再保存。",
              );
            const revision = body.revision + 1;
            db.prepare(
              "INSERT INTO progress VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, revision=excluded.revision, saved_at=excluded.saved_at",
            ).run(current.user_id, JSON.stringify(cleaned), revision, savedAt);
            db.exec("COMMIT");
            reply(res, 200, { revision, savedAt });
            return;
          } catch (error) {
            db.exec("ROLLBACK");
            throw error;
          }
        }
        throw new ApiError(405, "请求方法不支持。");
      } catch (error) {
        if (!res.headersSent)
          reply(res, error.status || 500, {
            error: error.status
              ? error.message
              : "账号服务暂时不可用，请稍后重试。",
          });
      }
    },
  };
}
