import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { revokeSessions } from "../scripts/revoke-sessions.mjs";
import { createAccounts } from "./accounts.mjs";
import { createProductionServer } from "../scripts/serve.mjs";
import { createDefaultState } from "../src/utils/learningState.js";
const staticRoot = fileURLToPath(new URL("../dist/", import.meta.url));
const origin = "https://academy.example.test";
const password = "fixture-password-12345";
async function start(directory, options = {}) {
  const accounts = await createAccounts({
    directory,
    staticRoot,
    origin,
    registration: true,
    ...options,
  });
  const { server, base } = await createProductionServer(staticRoot, {
    accounts,
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const root = `http://127.0.0.1:${server.address().port}${base}api/`;
  return {
    server,
    call: (path, method = "GET", data, headers = {}) =>
      fetch(root + path, {
        method,
        headers: {
          Origin: origin,
          "Content-Type": "application/json",
          ...headers,
        },
        ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
      }),
  };
}
async function close(server) {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
async function login(app, username, register = true) {
  const response = await app.call(register ? "register" : "login", "POST", {
    username,
    password,
  });
  assert.equal(response.status, 200, await response.clone().text());
  const data = await response.json();
  const header = response.headers.get("set-cookie");
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Strict/);
  assert.match(header, /Secure/);
  return { Cookie: header.split(";")[0], "X-CSRF-Token": data.csrf };
}

test("accounts isolate progress, preserve it across restart, reject conflicts, revoke and expire sessions", async () => {
  const directory = await mkdtemp(join(tmpdir(), "academy-accounts-"));
  let clock = Date.now();
  let app = await start(directory, { now: () => clock });
  try {
    assert.equal((await app.call("progress")).status, 401);
    const alice = await login(app, "alice");
    const bob = await login(app, "bob");
    const state = createDefaultState();
    state.notes = "Alice 的笔记";
    assert.equal(
      (
        await app.call(
          "progress",
          "PUT",
          { data: state, revision: 0 },
          { Cookie: alice.Cookie },
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await app.call(
          "progress",
          "PUT",
          { data: state, revision: 0 },
          { ...alice, Origin: "https://attacker.example" },
        )
      ).status,
      403,
    );
    const saved = await app.call(
      "progress",
      "PUT",
      { data: state, revision: 0 },
      alice,
    );
    assert.equal(saved.status, 200);
    assert.equal((await saved.json()).revision, 1);
    const own = await app.call("progress", "GET", undefined, alice);
    assert.equal(own.headers.get("cache-control"), "no-store");
    assert.equal((await own.json()).data.notes, "Alice 的笔记");
    assert.equal(
      (await (await app.call("progress", "GET", undefined, bob)).json()).data,
      null,
    );
    assert.equal(
      (
        await app.call(
          "progress",
          "PUT",
          { data: { notes: "bad" }, revision: 1 },
          alice,
        )
      ).status,
      400,
    );
    assert.equal(
      (await app.call("progress", "PUT", { data: state, revision: 0 }, alice))
        .status,
      409,
    );
    const results = await Promise.all([
      app.call("progress", "PUT", { data: state, revision: 1 }, alice),
      app.call("progress", "PUT", { data: state, revision: 1 }, alice),
    ]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const bytes = await readFile(join(directory, "accounts.sqlite"));
    assert.equal(
      bytes.includes(Buffer.from(password)),
      false,
      "数据库不能保存明文密码",
    );
    assert.equal(
      bytes.includes(Buffer.from(alice.Cookie.slice(16))),
      false,
      "数据库不能保存原始会话令牌",
    );
    await close(app.server);
    app = await start(directory, { now: () => clock });
    const aliceNew = await login(app, "alice", false);
    assert.equal(
      (await (await app.call("progress", "GET", undefined, aliceNew)).json())
        .data.notes,
      "Alice 的笔记",
    );
    assert.equal((await app.call("logout", "POST", {}, aliceNew)).status, 200);
    assert.equal(
      (await app.call("progress", "GET", undefined, aliceNew)).status,
      401,
    );
    const toRevoke = await login(app, "alice", false);
    assert((await revokeSessions(directory)) >= 1);
    assert.equal(
      (await app.call("progress", "GET", undefined, toRevoke)).status,
      401,
    );
    const again = await login(app, "alice", false);
    clock += 25 * 60 * 60 * 1000;
    assert.equal(
      (await app.call("progress", "GET", undefined, again)).status,
      401,
    );
  } finally {
    await close(app.server);
    await rm(directory, { recursive: true, force: true });
  }
});

test("login has origin protection, request limits, generic errors and registration policy", async () => {
  const directory = await mkdtemp(join(tmpdir(), "academy-policy-"));
  const app = await start(directory);
  try {
    assert.equal(
      (
        await app.call(
          "register",
          "POST",
          { username: "alice", password },
          { Origin: "https://attacker.example" },
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await app.call("register", "POST", {
          username: "alice",
          password: "short",
        })
      ).status,
      400,
    );
    const alice = await login(app, "alice");
    assert.equal(
      (
        await app.call("login", "POST", {
          username: "alice",
          password: password + "wrong",
        })
      ).status,
      401,
    );
    assert.equal(
      (await app.call("login", "POST", { username: "absent", password }))
        .status,
      401,
    );
    assert.equal(
      (
        await app.call(
          "progress",
          "PUT",
          { data: { padding: "x".repeat(2 * 1024 * 1024) }, revision: 0 },
          alice,
        )
      ).status,
      413,
    );
    let status;
    for (let i = 0; i < 12; i++)
      status = (await app.call("login", "POST", {})).status;
    assert.equal(status, 429);
  } finally {
    await close(app.server);
  }
  const locked = await start(directory, { registration: false });
  try {
    assert.equal(
      (await locked.call("register", "POST", { username: "charlie", password }))
        .status,
      403,
    );
  } finally {
    await close(locked.server);
    await rm(directory, { recursive: true, force: true });
  }
});

test("account storage refuses public directories, permissive folders and unsafe origins", async () => {
  const directory = await mkdtemp(join(tmpdir(), "academy-boundary-"));
  const { mkdir, chmod } = await import("node:fs/promises");
  const publicRoot = join(directory, "public");
  await mkdir(publicRoot);
  try {
    await assert.rejects(
      createAccounts({
        directory: join(publicRoot, "private"),
        staticRoot: publicRoot,
        origin,
      }),
    );
    await assert.rejects(
      createAccounts({
        directory: join(directory, "bad-origin"),
        staticRoot: publicRoot,
        origin: "http://remote.example",
      }),
    );
    if (process.platform !== "win32") {
      const exposed = join(directory, "exposed");
      await mkdir(exposed);
      await chmod(exposed, 0o755);
      await assert.rejects(
        createAccounts({ directory: exposed, staticRoot: publicRoot, origin }),
        /700/,
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("credential changes rotate recovery codes, revoke every session and preserve progress until deletion", async () => {
  const directory = await mkdtemp(join(tmpdir(), "academy-lifecycle-"));
  const app = await start(directory);
  const newPassword = "fixture-new-password-98765";
  async function auth(username, secret) {
    const response = await app.call("login", "POST", {
      username,
      password: secret,
    });
    assert.equal(response.status, 200);
    const data = await response.json();
    return {
      Cookie: response.headers.get("set-cookie").split(";")[0],
      "X-CSRF-Token": data.csrf,
    };
  }
  try {
    const registration = await app.call("register", "POST", {
      username: "lifecycle",
      password,
    });
    const registered = await registration.json();
    assert.match(registered.recoveryCode, /^[a-f0-9]{64}$/);
    const first = {
      Cookie: registration.headers.get("set-cookie").split(";")[0],
      "X-CSRF-Token": registered.csrf,
    };
    const second = await auth("lifecycle", password);
    const state = createDefaultState();
    state.notes = "需要保留的记录";
    assert.equal(
      (await app.call("progress", "PUT", { data: state, revision: 0 }, first))
        .status,
      200,
    );
    assert.equal(
      (
        await app.call(
          "password",
          "POST",
          { currentPassword: password, newPassword },
          { Cookie: first.Cookie },
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await app.call(
          "password",
          "POST",
          { currentPassword: "wrong-password-123", newPassword },
          first,
        )
      ).status,
      403,
    );
    const changed = await app.call(
      "password",
      "POST",
      { currentPassword: password, newPassword },
      first,
    );
    assert.equal(changed.status, 200);
    const rotated = await changed.json();
    assert.notEqual(rotated.recoveryCode, registered.recoveryCode);
    for (const headers of [first, second])
      assert.equal(
        (await app.call("progress", "GET", undefined, headers)).status,
        401,
      );
    assert.equal(
      (await app.call("login", "POST", { username: "lifecycle", password }))
        .status,
      401,
    );
    const active = await auth("lifecycle", newPassword);
    assert.equal(
      (await (await app.call("progress", "GET", undefined, active)).json()).data
        .notes,
      state.notes,
    );
    assert.equal(
      (
        await app.call("recover", "POST", {
          username: "lifecycle",
          recoveryCode: registered.recoveryCode,
          newPassword: password,
        })
      ).status,
      401,
    );
    const recovered = await app.call("recover", "POST", {
      username: "lifecycle",
      recoveryCode: rotated.recoveryCode,
      newPassword: password,
    });
    assert.equal(recovered.status, 200);
    const latest = await recovered.json();
    assert.notEqual(latest.recoveryCode, rotated.recoveryCode);
    assert.equal(
      (await app.call("progress", "GET", undefined, active)).status,
      401,
    );
    assert.equal(
      (
        await app.call("recover", "POST", {
          username: "lifecycle",
          recoveryCode: rotated.recoveryCode,
          newPassword: newPassword,
        })
      ).status,
      401,
    );
    // 本测试已经覆盖前 10 次凭证尝试；单独启动时间推进的实例继续验证删除。
    await close(app.server);
    const next = await start(directory, {
      now: () => Date.now() + 16 * 60 * 1000,
    });
    try {
      const logged = await next.call("login", "POST", {
        username: "lifecycle",
        password,
      });
      assert.equal(logged.status, 200);
      const session = await logged.json();
      const headers = {
        Cookie: logged.headers.get("set-cookie").split(";")[0],
        "X-CSRF-Token": session.csrf,
      };
      assert.equal(
        (
          await next.call(
            "delete-account",
            "POST",
            { currentPassword: password, confirmUsername: "other-user" },
            headers,
          )
        ).status,
        400,
      );
      assert.equal(
        (
          await next.call(
            "delete-account",
            "POST",
            { currentPassword: password, confirmUsername: "lifecycle" },
            headers,
          )
        ).status,
        200,
      );
      assert.equal(
        (await next.call("progress", "GET", undefined, headers)).status,
        401,
      );
      const { DatabaseSync } = await import("node:sqlite");
      const db = new DatabaseSync(join(directory, "accounts.sqlite"));
      try {
        for (const table of ["users", "sessions", "progress"])
          assert.equal(
            db.prepare(`SELECT count(*) AS count FROM ${table}`).get().count,
            0,
          );
      } finally {
        db.close();
      }
    } finally {
      await close(next.server);
    }
  } finally {
    if (app.server.listening) await close(app.server);
    await rm(directory, { recursive: true, force: true });
  }
});

test("migrates legacy accounts without losing passwords, progress or sessions and rejects future database versions", async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const { scryptSync, createHash } = await import("node:crypto");
  const directory = await mkdtemp(join(tmpdir(), "academy-migration-"));
  const db = new DatabaseSync(join(directory, "accounts.sqlite"));
  const salt = "fixture-salt";
  const legacyHash = scryptSync(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  }).toString("hex");
  db.exec(
    "CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL)",
  );
  db.prepare("INSERT INTO users VALUES (1,?,?,?)").run(
    "legacy",
    salt,
    legacyHash,
  );
  db.exec(
    "CREATE TABLE sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, csrf TEXT, expires INTEGER); CREATE TABLE progress(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT, revision INTEGER, saved_at TEXT)",
  );
  const legacyToken = "a".repeat(64);
  const legacyState = createDefaultState();
  legacyState.notes = "升级前的学习记录";
  db.prepare("INSERT INTO sessions VALUES (?,1,?,?)").run(
    createHash("sha256").update(legacyToken).digest("hex"),
    "b".repeat(64),
    Date.now() + 3600000,
  );
  db.prepare("INSERT INTO progress VALUES (1,?,1,?)").run(
    JSON.stringify(legacyState),
    new Date().toISOString(),
  );
  db.close();
  const app = await start(directory);
  try {
    const previous = await app.call("progress", "GET", undefined, {
      Cookie: "academy_session=" + legacyToken,
    });
    assert.equal(previous.status, 200);
    assert.equal((await previous.json()).data.notes, legacyState.notes);
    const headers = await login(app, "legacy", false);
    assert.equal(
      (await app.call("session", "GET", undefined, headers)).status,
      200,
    );
    const changed = await app.call(
      "password",
      "POST",
      { currentPassword: password, newPassword: "upgraded-password-98765" },
      headers,
    );
    assert.equal(changed.status, 200);
    assert.match((await changed.json()).recoveryCode, /^[a-f0-9]{64}$/);
  } finally {
    await close(app.server);
  }
  const future = new DatabaseSync(join(directory, "accounts.sqlite"));
  future.exec("PRAGMA user_version=99");
  future.close();
  try {
    await assert.rejects(start(directory), /数据库版本/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("expired recovery codes cannot replace credentials", async () => {
  const directory = await mkdtemp(join(tmpdir(), "academy-recovery-expiry-"));
  let clock = Date.now();
  const app = await start(directory, { now: () => clock });
  try {
    const response = await app.call("register", "POST", {
      username: "expiry",
      password,
    });
    const data = await response.json();
    clock += 366 * 24 * 60 * 60 * 1000;
    assert.equal(
      (
        await app.call("recover", "POST", {
          username: "expiry",
          recoveryCode: data.recoveryCode,
          newPassword: "another-password-12345",
        })
      ).status,
      401,
    );
    assert.equal(
      (await app.call("login", "POST", { username: "expiry", password }))
        .status,
      200,
    );
  } finally {
    await close(app.server);
    await rm(directory, { recursive: true, force: true });
  }
});

test("admin routes enforce current database roles and audit operational changes without exposing learning data", async () => {
  const { setAdminRole } = await import("../scripts/admin-users.mjs");
  const { DatabaseSync } = await import("node:sqlite");
  const directory = await mkdtemp(join(tmpdir(), "academy-admin-"));
  let clock = Date.now();
  const app = await start(directory, { now: () => clock });
  async function fetchUsers(headers, after = "0") {
    return app.call("admin/users?after=" + after, "GET", undefined, headers);
  }
  try {
    const oldAdmin = await login(app, "operator");
    const registration = await app.call("register", "POST", {
      username: "student",
      password,
      role: "admin",
    });
    assert.equal(registration.status, 200);
    const studentAccount = await registration.json();
    assert.equal(studentAccount.user.role, "learner");
    const learner = {
      Cookie: registration.headers.get("set-cookie").split(";")[0],
      "X-CSRF-Token": studentAccount.csrf,
    };
    await login(app, "second-operator");
    const fixtures = new DatabaseSync(join(directory, "accounts.sqlite"));
    const credential = fixtures
      .prepare("SELECT salt,password_hash FROM users WHERE username='student'")
      .get();
    for (let i = 0; i < 27; i++)
      fixtures
        .prepare(
          "INSERT INTO users(username,salt,password_hash) VALUES (?,?,?)",
        )
        .run(`fixture-${i}`, credential.salt, credential.password_hash);
    fixtures.close();
    assert.equal((await fetchUsers(learner)).status, 403);
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: 1,
            action: "disable",
            currentPassword: password,
            role: "admin",
          },
          learner,
        )
      ).status,
      403,
    );
    await setAdminRole(directory, "operator", "admin");
    assert.equal((await fetchUsers(oldAdmin)).status, 401);
    const admin = await login(app, "operator", false);
    const response = await fetchUsers(admin);
    assert.equal(response.status, 200);
    const listing = await response.json();
    assert.equal(listing.users.length, 25);
    assert(listing.nextCursor);
    const following = await (
      await fetchUsers(admin, String(listing.nextCursor))
    ).json();
    assert.equal(following.users.length, 5);
    assert.equal(following.nextCursor, null);
    assert(
      !following.users.some((user) =>
        listing.users.some((first) => first.id === user.id),
      ),
    );
    const student = listing.users.find((u) => u.username === "student");
    assert.equal(student.role, "learner");
    for (const user of listing.users)
      assert.deepEqual(Object.keys(user).sort(), [
        "courseAccess",
        "disabled",
        "id",
        "role",
        "username",
      ]);
    assert.equal((await fetchUsers(admin, "-1")).status, 400);
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: student.id,
            action: "disable",
            currentPassword: password,
          },
          { Cookie: admin.Cookie },
        )
      ).status,
      403,
    );
    clock += 16 * 60 * 1000;
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: student.id,
            action: "disable",
            currentPassword: "fixture-wrong-password",
          },
          admin,
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: student.id,
            action: "disable",
            currentPassword: password,
          },
          admin,
        )
      ).status,
      200,
    );
    assert.equal(
      (await app.call("progress", "GET", undefined, learner)).status,
      401,
    );
    assert.equal(
      (await app.call("login", "POST", { username: "student", password }))
        .status,
      401,
    );
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          { targetId: student.id, action: "enable", currentPassword: password },
          admin,
        )
      ).status,
      200,
    );
    const restored = await login(app, "student", false);
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: student.id,
            action: "revoke-sessions",
            currentPassword: password,
          },
          admin,
        )
      ).status,
      200,
    );
    assert.equal(
      (await app.call("session", "GET", undefined, restored)).status,
      200,
    );
    assert.equal(
      (await (await app.call("session", "GET", undefined, restored)).json())
        .user,
      null,
    );
    const own = listing.users.find((u) => u.username === "operator");
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          { targetId: own.id, action: "disable", currentPassword: password },
          admin,
        )
      ).status,
      400,
    );
    await assert.rejects(
      setAdminRole(directory, "operator", "learner"),
      /最后一个/,
    );
    assert.equal(
      (
        await app.call(
          "delete-account",
          "POST",
          { currentPassword: password, confirmUsername: "operator" },
          admin,
        )
      ).status,
      409,
    );
    clock += 16 * 60 * 1000;
    const records = await (
      await app.call("admin/audit", "GET", undefined, admin)
    ).json();
    for (const action of [
      "grant-admin",
      "disable",
      "enable",
      "revoke-sessions",
    ])
      assert(records.entries.some((row) => row.action === action));
    assert(!JSON.stringify(records).includes(password));
    // 审计写入失败时必须回滚停用，不允许出现未记录的状态变更。
    const db = new DatabaseSync(join(directory, "accounts.sqlite"));
    db.exec(
      "CREATE TRIGGER reject_audit BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT, 'fixture audit failure'); END",
    );
    assert.equal(
      (
        await app.call(
          "admin/update",
          "POST",
          {
            targetId: student.id,
            action: "disable",
            currentPassword: password,
          },
          admin,
        )
      ).status,
      500,
    );
    assert.equal(
      db.prepare("SELECT disabled FROM users WHERE id=?").get(student.id)
        .disabled,
      0,
    );
    db.exec("DROP TRIGGER reject_audit");
    db.close();
    await setAdminRole(directory, "second-operator", "admin");
    await setAdminRole(directory, "operator", "learner");
    assert.equal((await fetchUsers(admin)).status, 401);
    const demoted = await login(app, "operator", false);
    assert.equal((await fetchUsers(demoted)).status, 403);
  } finally {
    await close(app.server);
    await rm(directory, { recursive: true, force: true });
  }
});
