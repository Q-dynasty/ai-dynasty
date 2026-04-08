export function getCurrentStage({ projectStages, completedStageIds }) {
  return (
    projectStages.find((stage) => !completedStageIds.includes(stage.id)) ||
    projectStages[projectStages.length - 1]
  );
}

export function getTodayTask({ stage }) {
  return stage.todayTask;
}

export function getVisibleStageLessons({ stage }) {
  return stage.requiredLessonIds;
}

export function getCareerSnapshot({ projectStages, completedStageIds }) {
  const completedStages = projectStages.filter((stage) => completedStageIds.includes(stage.id));

  return {
    keywords: [...new Set(completedStages.flatMap((stage) => stage.jdKeywords))],
    resumeBullets: completedStages.map((stage) => stage.resumeBullet),
  };
}
