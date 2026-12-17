// 运维命令：在受控服务器上撤销所有登录会话，不删除账号或学习数据。
import { DatabaseSync } from "node:sqlite";
import { lstat, realpath } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
export async function revokeSessions(directory) {
  if (!directory) throw new Error("需要 DATA_DIR。");
  const path = join(await realpath(directory), "accounts.sqlite");
  const info = await lstat(path);
  if (!info.isFile() || info.isSymbolicLink())
    throw new Error("数据库文件无效。");
  const db = new DatabaseSync(path);
  try {
    const result = db.prepare("DELETE FROM sessions").run();
    return Number(result.changes);
  } finally {
    db.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  revokeSessions(process.env.DATA_DIR)
    .then((count) =>
      console.log(`已撤销 ${count} 个登录会话；账号与学习记录保留。`),
    )
    .catch(() => {
      console.error("会话撤销失败，请检查 DATA_DIR 与数据库文件。");
      process.exitCode = 1;
    });
