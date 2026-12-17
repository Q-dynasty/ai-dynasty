import { useEffect, useState } from "react";
import { getLocalBundle, membersOnly } from "#course-edition";
import { assetUrl } from "../utils/assets";

export default function useCourseContent(weekId, enabled) {
  const [resource, setResource] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!membersOnly || !enabled) {
      setResource(null);
      return;
    }
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(() => controller.abort(), 15000);
    setResource({ weekId, loading: true });

    async function load() {
      try {
        const response = await fetch(assetUrl(`api/course/${weekId}`), {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.headers.get("content-type")?.includes("application/json"))
          throw new Error("课程服务返回了无效响应，请联系站点管理员。");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "课程内容暂时无法读取。");
        if (data.week?.id !== weekId || !data.week.lessons?.length || !Array.isArray(data.guide?.questions))
          throw new Error("课程内容格式异常，请稍后重试。");
        if (active) setResource({ weekId, week: data.week, guide: data.guide, loading: false });
      } catch (error) {
        if (active) setResource({
          weekId, loading: false,
          error: error.name === "AbortError" ? "课程加载超时，请重试。" : error.message,
        });
      } finally {
        clearTimeout(timer);
      }
    }

    load();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [weekId, enabled, attempt]);

  if (!membersOnly) return getLocalBundle(weekId);
  const result = enabled && resource?.weekId === weekId ? resource : null;
  return { week: null, guide: null, loading: enabled, ...result, retry: () => setAttempt(count => count + 1) };
}
