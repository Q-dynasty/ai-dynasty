import { renderHook, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import useTextResource from "./useTextResource";

test("uses deployment prefix and rejects HTML fallback pages as resource text", async () => {
  vi.stubEnv("BASE_URL", "/academy/");
  globalThis.fetch.mockResolvedValueOnce({
    ok: true,
    headers: new Headers({ "content-type": "text/html" }),
    text: async () => "<html>fallback</html>",
  });
  const { result } = renderHook(() => useTextResource("/examples/test.mjs"));
  await waitFor(() => expect(result.current.error).toContain("无法加载"));
  expect(globalThis.fetch).toHaveBeenCalledWith(
    "/academy/examples/test.mjs",
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
  expect(result.current.text).toBe("");
  vi.unstubAllEnvs();
});
