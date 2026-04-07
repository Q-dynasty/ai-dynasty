export function flattenLessons(weeks) {
  return weeks.flatMap((week) => week.lessons.map((lesson) => ({ ...lesson, weekId: week.id })));
}

export function getWeekCompletion(week, completedLessonIds) {
  const completedCount = week.lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const totalCount = week.lessons.length;
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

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
    percent: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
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
  const completedCount = lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const totalCount = lessons.length;

  return {
    completedCount,
    totalCount,
    percent: totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100),
  };
}

export function getRecommendedPath(learnerProfiles, learningPaths, learnerProfileId) {
  const fallback = learningPaths[0];
  const profile = learnerProfiles.find((item) => item.id === learnerProfileId) || learnerProfiles[0];

  return learningPaths.find((item) => item.id === profile.recommendedPathId) || fallback;
}

export function getRecommendedNextStep({ weeks, selectedWeek, selectedLesson, recommendedPath }) {
  const pathWeeks = weeks.filter((week) => recommendedPath.weekIds.includes(week.id));
  const firstWeek = pathWeeks[0] || selectedWeek;
  const firstLesson = firstWeek.lessons[0] || selectedLesson;

  return {
    title: firstLesson.title,
    weekLabel: firstWeek.label,
    pathTitle: recommendedPath.title,
    reason: `先从 ${firstWeek.label} 开始，完成最小闭环后再进入下一条能力主线。`,
    actionLabel: "开始学习",
  };
}

export function getCapabilityCoverage(capabilityMap, completedLessonIds) {
  return capabilityMap.map((role) => {
    const coveredCount = role.capabilities.filter((capability) =>
      capability.lessonIds.some((lessonId) => completedLessonIds.includes(lessonId)),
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
