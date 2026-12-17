import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
  rm,
  lstat,
  readdir,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { validateBasePath } from "./deployment.mjs";
const root = fileURLToPath(new URL("..", import.meta.url));
const members = process.argv.includes("--members");
const buildRoot = members ? join(root, "members-build") : root;
const info = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(info.version))
  throw new Error("发布版本必须是三段数字。");
const manifest = JSON.parse(
  await readFile(join(buildRoot, "dist/deployment.json"), "utf8"),
);
validateBasePath(manifest.base);
if (manifest.access !== (members ? "members" : undefined)) throw new Error("构建的课程版本与打包命令不匹配。");
if (manifest.version !== 1) throw new Error("不支持的构建版本。");
const index = await readFile(join(buildRoot, "dist/index.html"), "utf8");
if (!index.includes(manifest.base + "assets/"))
  throw new Error("构建入口与部署前缀不匹配。");
async function verifyStatic(dir) {
  for (const entry of await readdir(dir)) {
    const path = join(dir, entry);
    const stat = await lstat(path);
    if (entry.startsWith(".") || stat.isSymbolicLink())
      throw new Error("发布产物不能含隐藏文件或符号链接。");
    if (stat.isDirectory()) await verifyStatic(path);
  }
}
await verifyStatic(join(buildRoot, "dist"));
const staging = await mkdtemp(join(tmpdir(), "academy-release-"));
try {
  await cp(join(buildRoot, "dist"), join(staging, "dist"), { recursive: true });
  if (members) {
    await verifyStatic(join(buildRoot, "private-content"));
    await cp(join(buildRoot, "private-content"), join(staging, "private-content"), {recursive: true});
  }
  await mkdir(join(staging, "scripts"));
  await cp(
    join(root, "server/accounts.mjs"),
    join(staging, "server/accounts.mjs"),
    { recursive: true },
  );
  await cp(join(root, "server/admin.mjs"), join(staging, "server/admin.mjs"));
  await mkdir(join(staging, "src/utils"), { recursive: true });
  await cp(join(root, "src/data"), join(staging, "src/data"), {
    recursive: true,
  });
  for (const name of ["learningState.js", "course.js"])
    await cp(join(root, "src/utils", name), join(staging, "src/utils", name));
  for (const name of [
    "serve.mjs",
    "deployment.mjs",
    "revoke-sessions.mjs",
    "admin-users.mjs",
    "account-backup.mjs",
  ])
    await cp(join(root, "scripts", name), join(staging, "scripts", name));
  await writeFile(
    join(staging, "package.json"),
    JSON.stringify(
      {
        name: info.name + "-runtime",
        version: info.version,
        private: true,
        type: "module",
        engines: info.engines,
        scripts: { start: "node scripts/serve.mjs" },
      },
      null,
      2,
    ) + "\n",
  );
  await cp(join(root, "../docs/ACCOUNTS.md"), join(staging, "ACCOUNTS.md"));
  await cp(join(root, "../docs/ADMIN.md"), join(staging, "ADMIN.md"));
  await writeFile(
    join(staging, "START.md"),
    `# 知行 AI 生产静态服务\n\n运行环境 Node.js 22.13+。运行包已包含服务端所需文件，无需安装依赖。\n\n${members ? "会员包必须按 ACCOUNTS.md 配置 ACCOUNTS_ENABLED=1、DATA_DIR 和 PUBLIC_ORIGIN，管理员在学习中心开通课程。只可对外暴露应用监听端口。" : "公开版可直接启动。"}\n\n默认监听 127.0.0.1:8080，部署前缀为 ${manifest.base}，健康检查为 ${manifest.base}healthz。\n用 HOST 和 PORT 配置监听；在 TLS 反向代理之后运行。\n\n本包包含课程、静态托管和可选账号模块，账号配置见 ACCOUNTS.md，管理操作见 ADMIN.md。课程授权支持人工开通。\n发布时保留旧版本目录，可切换回旧目录并重启实现回滚。请勿在运行目录原地覆盖文件。\n`,
  );
  const artifacts = join(root, "artifacts");
  await mkdir(artifacts, { recursive: true });
  const name = `zhixing-ai-${info.version}${members ? "-members" : ""}.tar.gz`;
  const archive = join(artifacts, name);
  execFileSync("tar", ["-czf", archive, "-C", staging, "."], { stdio: "pipe" });
  const digest = createHash("sha256")
    .update(await readFile(archive))
    .digest("hex");
  await writeFile(archive + ".sha256", `${digest}  ${name}\n`);
  console.log(
    `发布包已生成：artifacts/${name}（部署路径 ${manifest.base}），附 SHA-256 校验文件。`,
  );
} finally {
  await rm(staging, { recursive: true, force: true });
}
