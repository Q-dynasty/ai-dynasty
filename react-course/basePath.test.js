import { describe, expect, it } from "vitest";
import { resolveBasePath } from "./basePath";

describe("resolveBasePath", () => {
  it("returns root path for local development by default", () => {
    expect(resolveBasePath({})).toBe("/");
  });

  it("builds a repository base path on GitHub Actions", () => {
    expect(
      resolveBasePath({
        GITHUB_ACTIONS: "true",
        GITHUB_REPOSITORY: "Q-dynasty/ai-sdddup",
      }),
    ).toBe("/ai-sdddup/");
  });

  it("uses an explicit base path override when provided", () => {
    expect(
      resolveBasePath({
        VITE_BASE_PATH: "docs",
      }),
    ).toBe("/docs/");
  });
});
