import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { request } from "node:http";
import { createProductionServer } from "./serve.mjs";
import { validateBasePath } from "./deployment.mjs";

async function serve(root) {
  const { server, base } = await createProductionServer(root);
  await new Promise((accept, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", accept);
  });
  const url = `http://127.0.0.1:${server.address().port}`;
  return {
    server,
    base,
    get: (path, options) => fetch(url + path, options),
    raw: (path) =>
      new Promise((accept, reject) => {
        const req = request(url, { path }, (response) => {
          response.resume();
          response.on("end", () => accept(response.statusCode));
        });
        req.on("error", reject);
        req.end();
      }),
  };
}
async function close(server) {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}

test("deployment prefix is a safe path rather than an arbitrary URL", () => {
  for (const base of ["/", "/academy/", "/learn/v1/"])
    assert.equal(validateBasePath(base), base);
  for (const base of [
    "",
    "academy",
    "/academy",
    "//example.com/",
    "/a/../",
    "/%2e/",
    "/?x/",
    "/汉字/",
  ])
    assert.throws(() => validateBasePath(base));
});

test("production hosting enforces paths, headers, caching and readiness at root and prefix", async () => {
  const temp = await mkdtemp(join(tmpdir(), "academy-hosting-"));
  try {
    await writeFile(join(temp, "outside.txt"), "outside-private");
    for (const base of ["/", "/academy/"]) {
      const root = join(temp, base === "/" ? "root" : "prefix");
      await mkdir(join(root, "assets"), { recursive: true });
      await mkdir(join(root, "examples"), { recursive: true });
      await mkdir(join(root, ".private"));
      await writeFile(
        join(root, "deployment.json"),
        JSON.stringify({ version: 1, base }),
      );
      await writeFile(join(root, "index.html"), "<!doctype html><h1>学院</h1>");
      await writeFile(
        join(root, "assets/index-abcdefgh.js"),
        'console.log("app")',
      );
      await writeFile(join(root, "examples/hello.py"), 'print("hello")');
      await writeFile(join(root, ".private/secret.txt"), "private");
      await symlink(join(temp, "outside.txt"), join(root, "outside.txt"));
      await symlink(join(root, ".private/secret.txt"), join(root, "alias.txt"));
      const app = await serve(root);
      try {
        const html = await app.get(base);
        assert.equal(html.status, 200);
        assert.match(await html.text(), /学院/);
        assert.match(html.headers.get("content-type"), /text\/html/);
        assert.equal(html.headers.get("cache-control"), "no-cache");
        assert.equal(html.headers.get("x-content-type-options"), "nosniff");
        assert.equal(html.headers.get("x-frame-options"), "DENY");
        assert.match(
          html.headers.get("content-security-policy"),
          /frame-ancestors 'none'/,
        );
        assert.match(html.headers.get("permissions-policy"), /microphone=\(\)/);
        const cached = await app.get(base, {
          headers: { "If-None-Match": html.headers.get("etag") },
        });
        assert.equal(cached.status, 304);
        assert.equal(await cached.text(), "");
        const head = await app.get(base, { method: "HEAD" });
        assert.equal(head.status, 200);
        assert.equal(await head.text(), "");
        const js = await app.get(base + "assets/index-abcdefgh.js");
        assert.match(js.headers.get("cache-control"), /immutable/);
        assert.match(js.headers.get("content-type"), /javascript/);
        const example = await app.get(base + "examples/hello.py");
        assert.equal(example.status, 200);
        assert.match(example.headers.get("content-type"), /text\/plain/);
        assert.equal(await example.text(), 'print("hello")');
        for (const path of [
          "missing.md",
          "examples/",
          ".private/secret.txt",
          "outside.txt",
          "alias.txt",
          "unknown.exe",
        ]) {
          const response = await app.get(base + path);
          assert.equal(response.status, 404, path);
          assert.doesNotMatch(await response.text(), /学院|private/);
        }
        assert.equal(await app.raw(base + "%2e%2e/outside.txt"), 404);
        assert.equal(await app.raw(base + "%00secret"), 400);
        assert.equal(await app.raw(base + "%zz"), 400);
        const post = await app.get(base, { method: "POST", body: "ignored" });
        assert.equal(post.status, 405);
        assert.equal(post.headers.get("allow"), "GET, HEAD");
        assert.equal((await app.get(base + "healthz")).status, 200);
        if (base !== "/") {
          const redirect = await app.get("/academy", { redirect: "manual" });
          assert.equal(redirect.status, 308);
          assert.equal(redirect.headers.get("location"), base);
          assert.equal((await app.get("/")).status, 404);
        }
        await rm(join(root, "index.html"));
        assert.equal((await app.get(base + "healthz")).status, 503);
      } finally {
        await close(app.server);
      }
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test("actual built entry, assets, handbook, guide and both language examples are reachable", async () => {
  const root = fileURLToPath(new URL("../dist/", import.meta.url));
  const app = await serve(root);
  try {
    const html = await (await app.get(app.base)).text();
    const assetPaths = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(
      (match) => match[1],
    );
    assert(assetPaths.length >= 3, "入口应引用 JS、CSS 和图标");
    for (const path of [
      ...assetPaths,
      ...[
        "handbook/full-course-handbook.md",
        "homework-answers/week-01.md",
        "examples/week-01/README.md",
        "examples/week-01/hello-llm.mjs",
        "examples/week-01/hello-llm.py",
      ].map((p) => app.base + p),
    ]) {
      assert(path.startsWith(app.base), `资源前缀不匹配：${path}`);
      const response = await app.get(path);
      assert.equal(response.status, 200, path);
      assert.doesNotMatch(response.headers.get("content-type"), /text\/html/);
      assert((await response.text()).length > 20, `资源内容为空：${path}`);
    }
    assert.equal((await app.get(app.base + "not-found.md")).status, 404);
  } finally {
    await close(app.server);
  }
});

test("missing or invalid build manifest prevents a misleading successful startup", async () => {
  const root = await mkdtemp(join(tmpdir(), "academy-invalid-"));
  try {
    await assert.rejects(createProductionServer(root));
    await writeFile(
      join(root, "deployment.json"),
      JSON.stringify({ version: 1, base: "//external.example/" }),
    );
    await assert.rejects(createProductionServer(root));
    await writeFile(
      join(root, "deployment.json"),
      JSON.stringify({ version: 1, base: "/" }),
    );
    await assert.rejects(createProductionServer(root));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
