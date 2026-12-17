import {
  createDefaultState,
  isLearningState,
  parseBackup,
  createBackup,
  loadLegacyState,
} from "./learningState";
import { getRecommendedNextStep } from "./course";
import { weeks } from "../data/courseData.mjs";
import { learningPaths } from "../data/capabilityData.mjs";

test("backup roundtrips complete learning state", () => {
  const state = createDefaultState();
  state.notes = "我的笔记";
  state.checks = ["start-0"];
  expect(parseBackup(createBackup(state))).toEqual(state);
});

test.each([
  null,
  [],
  { progress: null },
  { ...createDefaultState(), view: "unknown" },
  {
    ...createDefaultState(),
    progress: { ...createDefaultState().progress, completedLessonIds: "w1l1" },
  },
  { ...createDefaultState(), quiz: { "week-1": [9, 0] } },
  {
    ...createDefaultState(),
    homework: { "week-1": { summary: "incomplete" } },
  },
  { ...createDefaultState(), labRuns: { unknown: [] } },
])("rejects malformed stored data: %j", (value) => {
  expect(isLearningState(value)).toBe(false);
  expect(() =>
    parseBackup(
      JSON.stringify({ format: "ai-learning-backup", version: 2, data: value }),
    ),
  ).toThrow();
});

test("rejects invalid JSON and unsupported backup versions", () => {
  expect(() => parseBackup("{broken")).toThrow("JSON");
  expect(() =>
    parseBackup(
      JSON.stringify({
        format: "ai-learning-backup",
        version: 9,
        data: createDefaultState(),
      }),
    ),
  ).toThrow("格式");
});

test("migrates valid legacy progress and homework while dropping unknown lesson IDs", () => {
  localStorage.setItem(
    "ai-course-progress-v1",
    JSON.stringify({
      selectedWeekId: "week-2",
      selectedLessonId: "w2l1",
      completedLessonIds: ["w1l1", "unknown", "w1l1"],
    }),
  );
  localStorage.setItem(
    "ai-course-homework-v1",
    JSON.stringify({ "week-1": { summary: "旧草稿" } }),
  );
  const state = loadLegacyState();
  expect(isLearningState(state)).toBe(true);
  expect(state.progress.completedLessonIds).toEqual(["w1l1"]);
  expect(state.progress.selectedWeekId).toBe("week-2");
  expect(state.homework["week-1"].summary).toBe("旧草稿");
});

test("recommendation progresses across completed paths and handles course completion", () => {
  const completedLessonIds = weeks
    .slice(0, 2)
    .flatMap((w) => w.lessons.map((l) => l.id));
  const args = {
    weeks,
    selectedWeek: weeks[0],
    selectedLesson: weeks[0].lessons[0],
    recommendedPath: learningPaths[0],
    completedLessonIds,
  };
  expect(getRecommendedNextStep(args).lessonId).toBe("w3l1");
  expect(
    getRecommendedNextStep({
      ...args,
      completedLessonIds: weeks.flatMap((w) => w.lessons.map((l) => l.id)),
    }).title,
  ).toContain("毕业作品");
});
