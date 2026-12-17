import { act, renderHook, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import useCourseContent from "./useCourseContent";

vi.mock("#course-edition", () => ({ membersOnly: true, getLocalBundle: () => null }));
const response = (status, data) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json" },
});
const lesson = (id) => ({ week: { id, lessons: [{ title: id }] }, guide: { questions: [] } });

test("会员课程首次拒绝后可重试，离开课程会清除已取得的正文", async () => {
  fetch.mockResolvedValueOnce(response(403, { error: "尚未开通课程" }));
  const { result, rerender } = renderHook(({ enabled }) => useCourseContent("week-1", enabled), { initialProps: { enabled: true } });
  await waitFor(() => expect(result.current.error).toBe("尚未开通课程"));
  expect(result.current.week).toBeNull();
  fetch.mockResolvedValueOnce(response(200, lesson("week-1")));
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.week?.id).toBe("week-1"));
  rerender({ enabled: false });
  expect(result.current.week).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("切换周次后忽略较晚到达的旧课程响应", async () => {
  let finishFirst;
  fetch.mockImplementationOnce(() => new Promise(resolve => { finishFirst = resolve; }))
    .mockResolvedValueOnce(response(200, lesson("week-2")));
  const { result, rerender } = renderHook(({ weekId }) => useCourseContent(weekId, true), { initialProps: { weekId: "week-1" } });
  rerender({ weekId: "week-2" });
  await waitFor(() => expect(result.current.week?.id).toBe("week-2"));
  await act(async () => finishFirst(response(200, lesson("week-1"))));
  expect(result.current.week.id).toBe("week-2");
});
