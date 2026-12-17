import { useEffect, useState } from "react";
import { assetUrl } from "../utils/assets";

export default function useTextResource(path) {
  const [resource, setResource] = useState({
    text: "",
    loading: false,
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    let cancelled = false;
    const timeout = setTimeout(() => controller.abort(), 15000);
    setResource({ text: "", loading: true, error: "" });
    fetch(assetUrl(path), { signal: controller.signal })
      .then((response) => {
        if (
          !response.ok ||
          response.headers?.get("content-type")?.includes("text/html")
        )
          throw new Error("资源暂时无法加载，请重试。");
        return response.text();
      })
      .then((text) => {
        if (!cancelled) setResource({ text, loading: false, error: "" });
      })
      .catch(() => {
        if (!cancelled)
          setResource({
            text: "",
            loading: false,
            error: "资源暂时无法加载，请检查网络后重试。",
          });
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [path, attempt]);
  return { ...resource, retry: () => setAttempt((value) => value + 1) };
}
