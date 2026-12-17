import { weeks } from "../data/courseCatalog.mjs";
import { learningPaths, learnerProfiles } from "../data/capabilityData.mjs";
import { stages, prepConcepts, quizCounts } from "../data/learningCatalog.mjs";
import { frontierTopics } from "../data/frontierContent.mjs";
import { getDefaultSubmission } from "./course.js";

export const MAX_BACKUP_BYTES = 16 * 1024 * 1024;
export const STORAGE_KEY = "ai-learning-state-v2";
export const views = [
  "home",
  "course",
  "homework",
  "handbook",
  "frontier",
  "career-lab",
  "hub",
];
const lessonIds = weeks.flatMap((w) => w.lessons.map((l) => l.id));
const weekIds = weeks.map((w) => w.id);
const checkIds = stages.flatMap((s) =>
  s.criteria.map((_, i) => `${s.id}-${i}`),
);
const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v, max = 20000) => typeof v === "string" && v.length <= max;
const idList = (v, allowed) =>
  Array.isArray(v) &&
  v.length <= allowed.length &&
  new Set(v).size === v.length &&
  v.every((id) => allowed.includes(id));

export function createDefaultState() {
  return {
    view: "home",
    profileId: learnerProfiles[0].id,
    pathId: learningPaths[0].id,
    progress: {
      selectedWeekId: weeks[0].id,
      selectedLessonId: lessonIds[0],
      completedLessonIds: [],
      lastVisitedAt: "",
    },
    homework: {},
    quiz: {},
    labRuns: {},
    bookmarks: [],
    checks: [],
    prep: [],
    frontier: [],
    notes: "",
    blockers: "",
  };
}

export function isLearningState(v) {
  if (
    !object(v) ||
    !views.includes(v.view) ||
    !learnerProfiles.some((p) => p.id === v.profileId) ||
    !learningPaths.some((p) => p.id === v.pathId)
  )
    return false;
  const p = v.progress;
  if (
    !object(p) ||
    !weekIds.includes(p.selectedWeekId) ||
    !weeks
      .find((w) => w.id === p.selectedWeekId)
      .lessons.some((l) => l.id === p.selectedLessonId) ||
    !idList(p.completedLessonIds, lessonIds) ||
    !text(p.lastVisitedAt, 100)
  )
    return false;
  if (
    !idList(v.bookmarks, lessonIds) ||
    !idList(v.checks, checkIds) ||
    !idList(
      v.prep,
      prepConcepts.map((c) => c[0]),
    ) ||
    !idList(
      v.frontier,
      frontierTopics.map((t) => t.id),
    ) ||
    !text(v.notes) ||
    !text(v.blockers)
  )
    return false;
  if (!object(v.homework) || !object(v.quiz) || !object(v.labRuns))
    return false;
  for (const [id, submission] of Object.entries(v.homework)) {
    if (
      !weekIds.includes(id) ||
      !object(submission) ||
      !["draft", "submitted"].includes(submission.status) ||
      !["1", "2", "3", "4", "5"].includes(submission.selfScore)
    )
      return false;
    if (
      !Object.keys(getDefaultSubmission(weeks[0])).every((key) =>
        text(submission[key]),
      )
    )
      return false;
  }
  for (const [id, answers] of Object.entries(v.quiz)) {
    if (
      !weekIds.includes(id) ||
      !Array.isArray(answers) ||
      answers.length !== quizCounts[id] ||
      !answers.every((a) => Number.isInteger(a) && a >= 0 && a <= 2)
    )
      return false;
  }
  for (const [id, runs] of Object.entries(v.labRuns)) {
    if (
      !weekIds.includes(id) ||
      !Array.isArray(runs) ||
      runs.length > 5 ||
      !runs.every(
        (run) =>
          object(run) &&
          text(run.input, 4000) &&
          text(run.timestamp, 100) &&
          text(run.result, 20000),
      )
    )
      return false;
  }
  return true;
}

export function loadLegacyState() {
  const state = createDefaultState();
  // 只迁移已知字段；旧值损坏时保留原键，使用新版本默认值。
  try {
    const profileId = JSON.parse(
      window.localStorage.getItem("ai-course-learner-profile-v1"),
    );
    const pathId = JSON.parse(
      window.localStorage.getItem("ai-course-selected-path-v1"),
    );
    if (learnerProfiles.some((p) => p.id === profileId))
      state.profileId = profileId;
    if (learningPaths.some((p) => p.id === pathId)) state.pathId = pathId;
    const old = JSON.parse(
      window.localStorage.getItem("ai-course-progress-v1"),
    );
    if (object(old)) {
      const week = weeks.find((w) => w.id === old.selectedWeekId) || weeks[0];
      state.progress = {
        selectedWeekId: week.id,
        selectedLessonId: week.lessons.some(
          (l) => l.id === old.selectedLessonId,
        )
          ? old.selectedLessonId
          : week.lessons[0].id,
        completedLessonIds: [
          ...new Set(
            Array.isArray(old.completedLessonIds)
              ? old.completedLessonIds.filter((id) => lessonIds.includes(id))
              : [],
          ),
        ],
        lastVisitedAt: text(old.lastVisitedAt, 100) ? old.lastVisitedAt : "",
      };
    }
    const homework = JSON.parse(
      window.localStorage.getItem("ai-course-homework-v1"),
    );
    if (object(homework)) {
      for (const week of weeks) {
        if (!object(homework[week.id])) continue;
        const submission = { ...getDefaultSubmission(week) };
        for (const key of Object.keys(submission))
          if (text(homework[week.id][key]))
            submission[key] = homework[week.id][key];
        const candidate = {
          ...state,
          homework: { ...state.homework, [week.id]: submission },
        };
        if (isLearningState(candidate)) state.homework = candidate.homework;
      }
    }
  } catch {
    /* 损坏的旧存储不会阻止新版本启动。 */
  }
  return state;
}

export function createBackup(state) {
  return JSON.stringify(
    {
      format: "ai-learning-backup",
      version: 2,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2,
  );
}

export function parseBackup(raw) {
  if (new Blob([raw]).size > MAX_BACKUP_BYTES)
    throw new Error("备份不能超过 16 MB。");
  let backup;
  try {
    backup = JSON.parse(raw);
  } catch {
    throw new Error("文件不是有效的 JSON 备份。");
  }
  if (
    backup?.format !== "ai-learning-backup" ||
    backup.version !== 2 ||
    !isLearningState(backup.data)
  )
    throw new Error("备份格式或学习数据不匹配，当前记录未改变。");
  // 白名单默认结构，丢弃额外顶层字段。
  return Object.fromEntries(
    Object.keys(createDefaultState()).map((key) => [key, backup.data[key]]),
  );
}

export function toggleItem(items, id) {
  return items.includes(id)
    ? items.filter((item) => item !== id)
    : [...items, id];
}
