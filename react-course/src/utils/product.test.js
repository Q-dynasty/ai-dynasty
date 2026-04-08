import { describe, expect, test } from "vitest";
import { projectStages } from "../data/productData.mjs";
import {
  getCareerSnapshot,
  getCurrentStage,
  getTodayTask,
  getVisibleStageLessons,
} from "./product";

describe("product selectors", () => {
  test("returns the first incomplete stage and its today task", () => {
    const currentStage = getCurrentStage({
      projectStages,
      completedStageIds: ["stage-foundation", "stage-structured-output"],
    });

    expect(currentStage.id).toBe("stage-rag");

    const todayTask = getTodayTask({ stage: currentStage });
    expect(todayTask.title).toBe("完成可引用回答");
    expect(todayTask.estimatedMinutes).toBe(45);
  });

  test("returns the required lessons for the selected stage", () => {
    const lessons = getVisibleStageLessons({
      stage: projectStages.find((item) => item.id === "stage-agent"),
    });

    expect(lessons).toEqual(["w7l1", "w7l2", "w7l3", "w8l1", "w8l2", "w8l3"]);
  });

  test("aggregates JD keywords and resume bullets from completed stages", () => {
    const snapshot = getCareerSnapshot({
      projectStages,
      completedStageIds: ["stage-foundation", "stage-rag"],
    });

    expect(snapshot.keywords).toContain("RAG");
    expect(snapshot.resumeBullets[0]).toMatch(/最小模型调用/);
  });
});
