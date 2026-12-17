export function flattenLessons(weeks) {
  return weeks.flatMap((week) =>
    week.lessons.map((lesson) => ({ ...lesson, weekId: week.id })),
  );
}

export function getWeekCompletion(week, completedLessonIds) {
  const completedCount = week.lessons.filter((lesson) =>
    completedLessonIds.includes(lesson.id),
  ).length;
  const totalCount = week.lessons.length;
  const percent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return {
    completedCount,
    totalCount,
    percent,
  };
}

export function getTotalLessonCount(weeks) {
  return flattenLessons(weeks).length;
}

export function getOverallProgress(weeks, completedLessonIds) {
  const totalLessons = getTotalLessonCount(weeks);
  const completedCount = flattenLessons(weeks).filter((lesson) =>
    completedLessonIds.includes(lesson.id),
  ).length;

  return {
    completedCount,
    totalLessons,
    percent:
      totalLessons === 0
        ? 0
        : Math.round((completedCount / totalLessons) * 100),
  };
}

export function getDefaultSubmission(week) {
  return {
    learnerName: "",
    title: `${week.label}｜${week.title} 作业提交`,
    summary: "",
    codePath: "",
    reflection: "",
    blockers: "",
    selfScore: "3",
    status: "draft",
    savedAt: "",
    submittedAt: "",
  };
}

export function formatDateTime(value) {
  if (!value) {
    return "未保存";
  }

  if (Number.isNaN(new Date(value).getTime())) return "未保存";

  return new Date(value).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getWeekAnswerPath(weekId) {
  const number = Number(weekId.replace("week-", ""));
  const suffix = String(number).padStart(2, "0");
  return `/homework-answers/week-${suffix}.md`;
}

export function getPathProgress(path, weeks, completedLessonIds) {
  const pathWeeks = weeks.filter((week) => path.weekIds.includes(week.id));
  const lessons = flattenLessons(pathWeeks);
  const completedCount = lessons.filter((lesson) =>
    completedLessonIds.includes(lesson.id),
  ).length;
  const totalCount = lessons.length;

  return {
    completedCount,
    totalCount,
    percent:
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100),
  };
}

export function getRecommendedPath(
  learnerProfiles,
  learningPaths,
  learnerProfileId,
) {
  const fallback = learningPaths[0];
  const profile =
    learnerProfiles.find((item) => item.id === learnerProfileId) ||
    learnerProfiles[0];

  return (
    learningPaths.find((item) => item.id === profile.recommendedPathId) ||
    fallback
  );
}

export function getRecommendedNextStep({
  weeks,
  selectedWeek,
  selectedLesson,
  recommendedPath,
  completedLessonIds = [],
}) {
  const pathWeeks = weeks.filter((week) =>
    recommendedPath.weekIds.includes(week.id),
  );
  const pathLessons = flattenLessons(pathWeeks);
  const allLessons = flattenLessons(weeks);
  const lesson =
    pathLessons.find((item) => !completedLessonIds.includes(item.id)) ||
    allLessons.find((item) => !completedLessonIds.includes(item.id)) ||
    allLessons[allLessons.length - 1] ||
    selectedLesson;
  const week = weeks.find((item) => item.id === lesson.weekId) || selectedWeek;
  const finished = allLessons.every((item) =>
    completedLessonIds.includes(item.id),
  );
  return {
    title: finished ? "整理毕业作品与阶段复盘" : lesson.title,
    weekId: week.id,
    lessonId: lesson.id,
    weekLabel: week.label,
    duration: lesson.duration,
    pathTitle: recommendedPath.title,
    reason: finished
      ? "所有课时已读完，接下来用验收清单检查实际作品。"
      : `沿着「${recommendedPath.title}」继续，先完成一个小任务，再进入下一步。`,
    actionLabel: finished ? "复习毕业课" : "继续学习",
  };
}

export function getCapabilityCoverage(capabilityMap, completedLessonIds) {
  return capabilityMap.map((role) => {
    const coveredCount = role.capabilities.filter((capability) =>
      capability.lessonIds.some((lessonId) =>
        completedLessonIds.includes(lessonId),
      ),
    ).length;

    return {
      ...role,
      coveredCount,
      totalCount: role.capabilities.length,
      percent:
        role.capabilities.length === 0
          ? 0
          : Math.round((coveredCount / role.capabilities.length) * 100),
    };
  });
}
