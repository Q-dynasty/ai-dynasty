import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
const root = fileURLToPath(new URL("..", import.meta.url));
const info = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const members = process.argv.includes("--members");
const archive = join(root, "artifacts", `zhixing-ai-${info.version}${members ? "-members" : ""}.tar.gz`);
const checksum = (await readFile(archive + ".sha256", "utf8")).split(" ")[0];
assert.equal(
  createHash("sha256")
    .update(await readFile(archive))
    .digest("hex"),
  checksum,
  "发布包校验和不匹配",
);
const temp = await mkdtemp(join(tmpdir(), "academy-package-test-"));
let server;
try {
  execFileSync("tar", ["-xzf", archive, "-C", temp]);
  const pkg = JSON.parse(await readFile(join(temp, "package.json"), "utf8"));
  assert.equal(pkg.dependencies, undefined, "运行包不应需要安装依赖");
  assert.equal(pkg.scripts.start, "node scripts/serve.mjs");
  const runtime = await import(
    pathToFileURL(join(temp, "scripts/serve.mjs")).href
  );
  if (members) {
    await assert.rejects(runtime.createProductionServer(join(temp, "dist")), /启用账号/);
    assert.deepEqual((await readdir(join(temp, "dist"))).sort(), ["assets", "deployment.json", "favicon.svg", "index.html"]);
  } else {
    const app = await runtime.createProductionServer(join(temp, "dist"));
    server = app.server;
    await new Promise((accept, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", accept);
    });
    const origin = `http://127.0.0.1:${server.address().port}`;
    const health = await fetch(origin + app.base + "healthz");
    assert.equal(health.status, 200);
    assert.equal(await health.text(), "ok");
    const response = await fetch(origin + app.base);
    assert.equal(response.status, 200);
    const html = await response.text();
    const entry = html.match(/src="([^"]+\.js)"/)[1];
    assert.equal((await fetch(origin + entry)).status, 200);
    const guide = await fetch(origin + app.base + "examples/week-01/README.md");
    assert.equal(guide.status, 200);
    assert.match(await guide.text(), /离线演练/);
    await new Promise((resolve) => {
      server.closeAllConnections();
      server.close(resolve);
    });
    server = null;
  }
  const { createAccounts } = await import(
    pathToFileURL(join(temp, "server/accounts.mjs")).href
  );
  const accounts = await createAccounts({
    directory: join(temp, "private-data"),
    staticRoot: join(temp, "dist"),
    origin: "https://academy.example.test",
    registration: true,
  });
  const enabled = await runtime.createProductionServer(join(temp, "dist"), {
    accounts,
  });
  server = enabled.server;
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const api = `http://127.0.0.1:${server.address().port}${enabled.base}api/`;
  const home = api.slice(0, -4);
  const protectedPaths = ["api/course/week-1", "examples/week-01/README.md", "handbook/full-course-handbook.md", "homework-answers/week-01.md"];
  async function checkAccess(headers, status) {
    for (const path of protectedPaths) {
      const response = await fetch(home + path, { headers });
      assert.equal(response.status, status, path);
      assert.equal(response.headers.get("cache-control"), "no-store");
      if (status === 200 && path.startsWith("api/")) {
        const { week, guide } = await response.json();
        assert.equal(week.id, "week-1");
        assert(week.lessons[0].easy && guide.questions.length);
      }
    }
  }
  if (members) {
    const homePage = await fetch(home);
    assert.equal(homePage.status, 200);
    const entry = (await homePage.text()).match(/src="([^"]+\.js)"/)[1];
    assert.equal((await fetch(new URL(entry, home))).status, 200);
    assert.equal((await fetch(home + "healthz")).status, 200);
    await checkAccess({}, 401);
    assert.equal((await fetch(home + "private-content/examples/week-01/README.md")).status, 404);
  }
  const session = await fetch(api + "session");
  assert.equal((await session.json()).enabled, true);
  const registration = await fetch(api + "register", {
    method: "POST",
    headers: {
      Origin: "https://academy.example.test",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: "package-test",
      password: "fixture-package-only-123",
    }),
  });
  assert.equal(registration.status, 200);
  assert.match(registration.headers.get("set-cookie"), /HttpOnly/);
  if (members) await checkAccess({ Cookie: registration.headers.get("set-cookie").split(";")[0] }, 403);
  await readFile(join(temp, "ADMIN.md"), "utf8");
  const { setAdminRole } = await import(
    pathToFileURL(join(temp, "scripts/admin-users.mjs")).href
  );
  await setAdminRole(join(temp, "private-data"), "package-test", "admin");
  const login = await fetch(api + "login", {
    method: "POST",
    headers: {
      Origin: "https://academy.example.test",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: "package-test",
      password: "fixture-package-only-123",
    }),
  });
  assert.equal(login.status, 200);
  const admin = await login.json();
  assert.equal(admin.user.role, "admin");
  const users = await fetch(api + "admin/users", {
    headers: { Cookie: login.headers.get("set-cookie").split(";")[0] },
  });
  assert.equal(users.status, 200);
  assert.equal((await users.json()).users[0].username, "package-test");
  if (members) {
    const origin = "https://academy.example.test";
    const cookie = login.headers.get("set-cookie").split(";")[0];
    await checkAccess({ Cookie: cookie }, 200);
    const student = await fetch(api + "register", {
      method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ username: "student-test", password: "learner-fixture-password" }),
    });
    assert.equal(student.status, 200);
    const learnerHeaders = { Cookie: student.headers.get("set-cookie").split(";")[0] };
    const listing = await (await fetch(api + "admin/users", { headers: { Cookie: cookie } })).json();
    const targetId = listing.users.find(user => user.username === "student-test").id;
    for (const [action, status] of [["grant-course", 200], ["revoke-course", 403]]) {
      const change = await fetch(api + "admin/update", {
        method: "POST",
        headers: { Origin: origin, Cookie: cookie, "Content-Type": "application/json", "X-CSRF-Token": admin.csrf },
        body: JSON.stringify({ action, targetId, currentPassword: "fixture-package-only-123" }),
      });
      assert.equal(change.status, 200, await change.text());
      await checkAccess(learnerHeaders, status);
    }
  }
  console.log(
    members ? "会员包通过校验，课程与下载已验证未登录、未开通、授权与撤权四种状态。" : "发布包验证通过：SHA-256、解压、零依赖运行、健康检查、入口 JS、课程指南、账号注册和管理员授权读取均正常。",
  );
  const { createDefaultState } = await import(
    pathToFileURL(join(temp, "src/utils/learningState.js")).href
  );
  const state = createDefaultState();
  state.notes = "备份前的学员笔记";
  const testOrigin = "https://academy.example.test";
  const oldCookie = login.headers.get("set-cookie").split(";")[0];
  const saved = await fetch(api + "progress", {
    method: "PUT",
    headers: { Origin: testOrigin, Cookie: oldCookie, "Content-Type": "application/json", "X-CSRF-Token": admin.csrf },
    body: JSON.stringify({ data: state, revision: 0 }),
  });
  assert.equal(saved.status, 200);

  const script = join(temp, "scripts/account-backup.mjs");
  const env = { ...process.env, DATA_DIR: join(temp, "private-data") };
  const backupParent = join(temp, "backup-root");
  const recoveryParent = join(temp, "recovery-root");
  await mkdir(backupParent, { mode: 0o700 });
  await mkdir(recoveryParent, { mode: 0o700 });
  function runBackup(...args) {
    return execFileSync(process.execPath, [script, ...args], { env, encoding: "utf8", stdio: "pipe" }).trim();
  }
  const snapshot = runBackup("backup", backupParent);
  assert.deepEqual(await readdir(snapshot), ["accounts.sqlite"]);
  if (process.platform !== "win32")
    assert.equal((await stat(join(snapshot, "accounts.sqlite"))).mode & 0o777, 0o600);
  const restored = runBackup("restore", snapshot, recoveryParent);
  assert.notEqual(restored, snapshot);
  assert.deepEqual(await readdir(restored), ["accounts.sqlite"]);
  const active = await fetch(api + "progress", { headers: { Cookie: oldCookie } });
  assert.equal(active.status, 200, "备份不应撤销原站用户会话");

  const corrupt = join(temp, "corrupt-backup");
  await mkdir(corrupt, { mode: 0o700 });
  await writeFile(join(corrupt, "accounts.sqlite"), "invalid fixture");
  const failure = spawnSync(process.execPath, [script, "restore", corrupt, recoveryParent], { env });
  assert.equal(failure.status, 1);
  assert.equal((await readdir(recoveryParent)).length, 1, "损坏的备份不得留下可恢复产物");
  const publicDirectory = join(temp, "dist/private-fixture");
  await mkdir(publicDirectory, { mode: 0o700 });
  const unsafe = spawnSync(process.execPath, [script, "backup", publicDirectory], { env });
  assert.equal(unsafe.status, 1);
  assert.deepEqual(await readdir(publicDirectory), []);

  await new Promise((resolve) => {
    server.closeAllConnections();
    server.close(resolve);
  });
  server = null;
  const restoredAccounts = await createAccounts({
    directory: restored,
    staticRoot: join(temp, "dist"),
    origin: testOrigin,
  });
  const isolated = await runtime.createProductionServer(join(temp, "dist"), { accounts: restoredAccounts });
  server = isolated.server;
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const restoredApi = `http://127.0.0.1:${server.address().port}${isolated.base}api/`;
  assert.equal((await fetch(restoredApi + "progress", { headers: { Cookie: oldCookie } })).status, 401);
  const newLogin = await fetch(restoredApi + "login", {
    method: "POST",
    headers: { Origin: testOrigin, "Content-Type": "application/json" },
    body: JSON.stringify({ username: "package-test", password: "fixture-package-only-123" }),
  });
  assert.equal(newLogin.status, 200);
  assert.equal((await newLogin.json()).user.role, "admin");
  const newCookie = newLogin.headers.get("set-cookie").split(";")[0];
  const progress = await fetch(restoredApi + "progress", { headers: { Cookie: newCookie } });
  const restoredProgress = await progress.json();
  assert.equal(restoredProgress.data.notes, state.notes);
  assert.equal(restoredProgress.revision, 1);
  if (members) {
    const restoredListing = await fetch(restoredApi + "admin/users", { headers: { Cookie: newCookie } });
    const restoredLearner = (await restoredListing.json()).users.find(user => user.username === "student-test");
    assert.equal(restoredLearner.courseAccess, false);
  }
  console.log("已验证在线备份、隔离恢复、旧会话失效、重新登录与进度恢复。");
} finally {
  if (server) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  await rm(temp, { recursive: true, force: true });
}
