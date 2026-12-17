export function validateBasePath(value) {
  if (typeof value !== "string" || !/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(value)) {
    throw new Error(
      "VITE_BASE_PATH 必须是带首尾斜杠的路径，例如 / 或 /academy/。",
    );
  }
  return value;
}

export const privateResourceDirs = ["examples", "handbook", "homework-answers"];
