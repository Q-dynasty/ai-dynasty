import { act, renderHook } from "@testing-library/react";
import { vi } from "vitest";
import useLocalStorage from "./useLocalStorage";

test("prevents a stale tab from replacing newer persisted homework", () => {
  localStorage.setItem("test-state", JSON.stringify({ notes: "原始记录" }));
  const { result } = renderHook(() => useLocalStorage("test-state", {}));
  localStorage.setItem(
    "test-state",
    JSON.stringify({ notes: "另一个标签页的新记录" }),
  );
  act(() => result.current[1]({ notes: "本页尚未保存的笔记" }));
  expect(JSON.parse(localStorage.getItem("test-state")).notes).toBe(
    "另一个标签页的新记录",
  );
  expect(result.current[0].notes).toBe("本页尚未保存的笔记");
  expect(result.current[2]).toContain("停止保存");
});

test("storage event warns an idle tab and reload reads the latest record", () => {
  const { result, unmount } = renderHook(() =>
    useLocalStorage("test-state", { notes: "" }),
  );
  localStorage.setItem("test-state", JSON.stringify({ notes: "最新记录" }));
  act(() =>
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "test-state",
        newValue: localStorage.getItem("test-state"),
        storageArea: localStorage,
      }),
    ),
  );
  expect(result.current[2]).toContain("另一个标签页");
  unmount();
  const next = renderHook(() => useLocalStorage("test-state", {}));
  expect(next.result.current[0].notes).toBe("最新记录");
});

test("failed persistence can retry without falsely reporting a conflict", () => {
  const { result } = renderHook(() =>
    useLocalStorage("test-state", { notes: "" }),
  );
  const fail = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementationOnce(() => {
      throw new DOMException("Quota exceeded");
    });
  act(() => result.current[1]({ notes: "保留笔记" }));
  expect(result.current[2]).toContain("浏览器未能保存");
  fail.mockRestore();
  act(() => result.current[1]({ notes: "再次保存" }));
  expect(result.current[2]).toBe("");
  expect(JSON.parse(localStorage.getItem("test-state")).notes).toBe("再次保存");
});
