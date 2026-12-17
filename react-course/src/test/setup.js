import "@testing-library/jest-dom";
import { beforeEach, vi } from "vitest";

export function mockFetch(input) {
  const url = String(input);
  return Promise.resolve({
    ok: true,
    headers: new Headers({
      "content-type": url.endsWith(".md") ? "text/markdown" : "text/plain",
    }),
    text: async () =>
      url.endsWith(".md")
        ? "# 测试讲义\n\n用于验证加载结果。"
        : "// test example code",
  });
}
beforeEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  globalThis.fetch = vi.fn(mockFetch);
  window.scrollTo = vi.fn();
});
