import { useCallback, useEffect, useRef, useState } from "react";

export default function useLocalStorage(
  key,
  initialValue,
  validate = () => true,
) {
  const [initial] = useState(() => {
    const fallback = () =>
      typeof initialValue === "function" ? initialValue() : initialValue;
    let raw = null;
    try {
      raw = window.localStorage.getItem(key);
      if (raw === null) return { value: fallback(), error: "", raw };
      const value = JSON.parse(raw);
      if (!validate(value)) throw new Error("invalid data");
      return { value, error: "", raw };
    } catch {
      return {
        value: fallback(),
        raw,
        error:
          "本地学习记录无法读取，已使用临时记录。原记录尚未覆盖；可在学习记录页导入备份。",
      };
    }
  });
  const [value, setValue] = useState(initial.value);
  const [error, setError] = useState(initial.error);
  const dirty = useRef(false);
  const lastPersisted = useRef(initial.raw);
  const conflictMessage =
    "另一个标签页已更新学习记录，本页暂时停止保存以防覆盖。请先导出本页备份，再刷新载入最新记录。";

  useEffect(() => {
    function onStorage(event) {
      if (
        (event.key === key || event.key === null) &&
        event.storageArea === window.localStorage
      ) {
        if (window.localStorage.getItem(key) !== lastPersisted.current)
          setError(conflictMessage);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);
  const updateValue = useCallback((next) => {
    dirty.current = true;
    setValue((previous) =>
      typeof next === "function" ? next(previous) : next,
    );
  }, []);

  useEffect(() => {
    if (!dirty.current) return;
    try {
      if (window.localStorage.getItem(key) !== lastPersisted.current) {
        setError(conflictMessage);
        return;
      }
      const raw = JSON.stringify(value);
      window.localStorage.setItem(key, raw);
      lastPersisted.current = raw;
      setError("");
    } catch {
      setError(
        "浏览器未能保存记录（存储被禁用或空间不足）。本次仍可学习，请在离开前导出备份。",
      );
    }
  }, [key, value]);

  return [value, updateValue, error];
}
