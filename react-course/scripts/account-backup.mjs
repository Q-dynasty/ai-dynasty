import { DatabaseSync } from "node:sqlite";
import { chmod, lstat, mkdtemp, open, realpath, rename, rm, stat } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { accountSchemaVersion } from "../server/accounts.mjs";

async function privateDirectory(path) {
  if (!path || !isAbsolute(path)) throw new Error("请输入现有目录的绝对路径。");
  const directory = await realpath(path);
  const info = await stat(directory);
  if (!info.isDirectory() || (process.platform !== "win32" && (info.mode & 0o077)))
    throw new Error("目录必须是仅运行用户可访问的目录（POSIX 权限 700）。");
  return directory;
}

async function assertOutsideWebRoot(directory) {
  for (const path of ["../dist/", "../public/", "../members-build/dist/"]) {
    const webRoot = await realpath(new URL(path, import.meta.url)).catch(error => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    if (!webRoot) continue;
    const location = relative(webRoot, directory);
    if (location !== ".." && !location.startsWith(".." + sep) && !isAbsolute(location))
      throw new Error("数据库和备份必须位于静态站点目录之外。");
  }
}

function assertAccountSchema(db) {
  const { user_version: version } = db.prepare("PRAGMA user_version").get();
  if (version !== accountSchemaVersion)
    throw new Error("备份与恢复需要匹配当前账号数据库版本。");
  const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type='table'").all();
  const names = new Set(tables.map(table => table.name));
  if (!["users", "progress", "sessions", "limits", "audit"].every(name => names.has(name)))
    throw new Error("文件缺少账号数据库要求的表。");
}

export async function copyAccountDatabase(sourceDirectory, outputParent, mode) {
  if (!["backup", "restore"].includes(mode)) throw new Error("请选择备份或恢复。");
  const sourceRoot = await privateDirectory(sourceDirectory);
  const targetRoot = await privateDirectory(outputParent);
  await assertOutsideWebRoot(sourceRoot);
  await assertOutsideWebRoot(targetRoot);
  const sourcePath = join(sourceRoot, "accounts.sqlite");
  if (!(await lstat(sourcePath)).isFile())
    throw new Error("账号数据库必须是普通文件。");

  const prefix = mode === "backup" ? "snapshot-" : "restored-";
  const target = await mkdtemp(join(targetRoot, prefix));
  const pending = join(target, ".accounts-pending.sqlite");
  try {
    const source = new DatabaseSync(sourcePath, { readOnly: true });
    try {
      source.exec("PRAGMA busy_timeout=5000; PRAGMA trusted_schema=OFF;");
      assertAccountSchema(source);
      source.prepare("VACUUM INTO ?").run(pending);
    } finally {
      source.close();
    }

    await chmod(pending, 0o600);
    const snapshot = new DatabaseSync(pending);
    try {
      snapshot.exec("PRAGMA trusted_schema=OFF; PRAGMA journal_mode=DELETE; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;");
      assertAccountSchema(snapshot);
      snapshot.exec("DELETE FROM sessions");
      const integrity = snapshot.prepare("PRAGMA integrity_check(1)").get();
      if (integrity.integrity_check !== "ok" || snapshot.prepare("PRAGMA foreign_key_check").get())
        throw new Error("数据库完整性检查失败，快照未发布。");
    } finally {
      snapshot.close();
    }
    const file = await open(pending, "r");
    try {
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(pending, join(target, "accounts.sqlite"));
    return target;
  } catch (error) {
    await rm(target, { recursive: true, force: true });
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, first, second] = process.argv.slice(2);
  const backup = mode === "backup" && first && !second;
  const restore = mode === "restore" && first && second && process.argv.length === 5;
  if (!backup && !restore) {
    console.error([
      "备份：DATA_DIR=绝对目录 node scripts/account-backup.mjs backup 备份父目录",
      "恢复：node scripts/account-backup.mjs restore 备份目录 恢复父目录",
    ].join("\n"));
    process.exitCode = 1;
  } else {
    try {
      console.log(await copyAccountDatabase(
        backup ? process.env.DATA_DIR : first,
        backup ? first : second,
        mode,
      ));
    } catch (error) {
      console.error(`数据库操作失败。${error.message}`);
      process.exitCode = 1;
    }
  }
}
