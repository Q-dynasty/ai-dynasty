// 生产静态托管；账号服务仅在管理员明确启用时运行。
import { createServer } from "node:http";
import { realpath, readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { resolve, relative, extname, sep, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pipeline } from "node:stream/promises";
import { privateResourceDirs, validateBasePath } from "./deployment.mjs";

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".py": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};
const csp =
  "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";

export async function createProductionServer(
  directory,
  { accounts = null } = {},
) {
  const root = await realpath(directory);
  const manifest = JSON.parse(
    await readFile(resolve(root, "deployment.json"), "utf8"),
  );
  if (manifest.version !== 1)
    throw new Error("不支持的构建配置，请重新运行 npm run build。");
  const base = validateBasePath(manifest.base);
  if (!(await stat(resolve(root, "index.html"))).isFile())
    throw new Error("构建缺少入口文件。");
  if (manifest.access !== undefined && manifest.access !== "members")
    throw new Error("不支持的课程访问模式。");
  const members = manifest.access === "members";
  if (members && typeof accounts?.requireCourse !== "function")
    throw new Error("会员版本需要启用账号服务。");
  const privateRoot = members ? await realpath(resolve(root, "../private-content")) : null;
  if (privateRoot && (privateRoot === root || privateRoot.startsWith(root + sep) || root.startsWith(privateRoot + sep)))
    throw new Error("会员资源必须位于独立的私有目录。");
  const catalog = members ? await import("../src/data/courseData.mjs") : null;
  const guides = members ? await import("../src/data/learningContent.mjs") : null;
  const server = createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()",
    );
    res.setHeader("Content-Security-Policy", csp);
    res.setHeader("Cache-Control", "no-store");
    function reply(status, message) {
      res.statusCode = status;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Length", Buffer.byteLength(message));
      res.end(req.method === "HEAD" ? undefined : message);
    }
    let pathname;
    try {
      pathname = decodeURIComponent((req.url || "/").split("?")[0]);
    } catch {
      reply(400, "Invalid request path");
      return;
    }
    if (
      !pathname.startsWith("/") ||
      pathname.includes("\\") ||
      /[\x00-\x1f\x7f]/.test(pathname)
    ) {
      reply(400, "Invalid request path");
      return;
    }
    if (base !== "/" && pathname === base.slice(0, -1)) {
      res.statusCode = 308;
      res.setHeader("Location", base);
      res.end();
      return;
    }
    if (!pathname.startsWith(base)) {
      reply(404, "Not found");
      return;
    }
    const route = pathname.slice(base.length);
    if (members && route.startsWith("api/course/")) {
      if (req.method !== "GET") {
        res.setHeader("Allow", "GET");
        reply(405, "Method not allowed");
        return;
      }
      if (!accounts.requireCourse(req, res)) return;
      const week = catalog.weeks.find(item => item.id === route.slice("api/course/".length));
      if (!week) {
        reply(404, "Not found");
        return;
      }
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ week, guide: guides.weekGuides[week.id] }));
      return;
    }
    if (route.startsWith("api/")) {
      if (accounts) await accounts.handle(req, res, route, base);
      else {
        res.writeHead(503, {
          "Content-Type": "application/json; charset=utf-8",
        });
        res.end(
          JSON.stringify({
            enabled: false,
            error: "本站尚未启用账号服务，可继续本地学习。",
          }),
        );
      }
      return;
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      res.setHeader("Allow", "GET, HEAD");
      reply(405, "Method not allowed");
      return;
    }
    if (route === "healthz") {
      try {
        if (!(await stat(resolve(root, "index.html"))).isFile())
          throw new Error("not ready");
        reply(200, "ok");
      } catch {
        reply(503, "not ready");
      }
      return;
    }
    if (route.split("/").some((part) => part.startsWith("."))) {
      reply(404, "Not found");
      return;
    }
    const requested = route === "" ? "index.html" : route;
    const type = types[extname(requested).toLowerCase()];
    if (!type) {
      reply(404, "Not found");
      return;
    }
    try {
      const protectedFile = members && privateResourceDirs.includes(route.split("/")[0]);
      if (protectedFile && !accounts.requireCourse(req, res)) return;
      const resourceRoot = protectedFile ? privateRoot : root;
      const target = await realpath(resolve(resourceRoot, requested));
      const within = relative(resourceRoot, target);
      if (
        !within ||
        within === ".." ||
        within.startsWith(".." + sep) ||
        isAbsolute(within) ||
        within.split(sep).some((part) => part.startsWith("."))
      ) {
        reply(404, "Not found");
        return;
      }
      const info = await stat(target);
      if (!info.isFile()) {
        reply(404, "Not found");
        return;
      }
      res.setHeader("Content-Type", type);
      res.setHeader(
        "Cache-Control",
        /^assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(?:js|css)$/.test(route)
          ? "public, max-age=31536000, immutable"
          : protectedFile ? "no-store" : "no-cache",
      );
      const etag = `W/"${info.size.toString(16)}-${info.mtimeMs.toString(16)}"`;
      res.setHeader("ETag", etag);
      if (req.headers["if-none-match"] === etag) {
        res.statusCode = 304;
        res.end();
        return;
      }
      res.setHeader("Content-Length", info.size);
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      await pipeline(createReadStream(target), res);
    } catch (error) {
      if (res.headersSent || res.destroyed) {
        res.destroy();
        return;
      }
      reply(
        ["ENOENT", "ENOTDIR", "EACCES", "ELOOP"].includes(error.code)
          ? 404
          : 500,
        "Resource unavailable",
      );
    }
  });
  if (accounts) server.once("close", () => accounts.close());
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.keepAliveTimeout = 5000;
  return { server, base };
}

async function main() {
  const port = process.env.PORT || "8080";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)
    throw new Error("PORT 必须是 1 到 65535 的整数。");
  const host = process.env.HOST || "127.0.0.1";
  const directory = fileURLToPath(new URL("../dist/", import.meta.url));
  let accounts = null;
  if (process.env.ACCOUNTS_ENABLED === "1") {
    if (
      !process.env.DATA_DIR ||
      !isAbsolute(process.env.DATA_DIR) ||
      !process.env.PUBLIC_ORIGIN
    )
      throw new Error("启用账号需要绝对 DATA_DIR 与 PUBLIC_ORIGIN。");
    const { createAccounts } = await import("../server/accounts.mjs");
    accounts = await createAccounts({
      directory: process.env.DATA_DIR,
      staticRoot: directory,
      origin: process.env.PUBLIC_ORIGIN,
      registration: process.env.ALLOW_REGISTRATION === "1",
    });
  }
  const { server, base } = await createProductionServer(directory, {
    accounts,
  });
  await new Promise((accept, reject) => {
    server.once("error", reject);
    server.listen(Number(port), host, accept);
  });
  console.log(
    `生产静态服务已启动：http://${host}:${port}${base}；健康检查：${base}healthz`,
  );
  function shutdown() {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  }
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch(() => {
    console.error(
      "生产服务启动失败：请确认 npm run build 已完成、构建配置有效且 HOST/PORT 可监听。",
    );
    process.exitCode = 1;
  });
