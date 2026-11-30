import type { ExcelDailyTaskRow } from "#src/models/genshinAssets/commissions/ExcelDailyTaskRow";

import { toCommissionTask } from "#src/services/genshinAssets/commissions/toCommissionTask";
import { describe, expect, test } from "vitest";

describe(toCommissionTask, () => {
  const ID = 10_100;
  const PREFERRED_REGION = "mondstadt";
  const row: ExcelDailyTaskRow = {
    centerPosition: "Event_10100",
    cityId: 1,
    enterDistance: 40,
    exitDistance: 60,
    finishProgress: 8,
    finishType: "DAILY_FINISH_MONSTER_NUM",
    id: ID,
    newGroupVec: [133_003_474],
    oldGroupVec: [133_003_170],
    poolId: 1001,
    questId: 0,
    taskRewardId: 2,
    titleTextMapHash: 1001,
    type: "DAILY_TASK_SCENE",
  };

  test("should read a scene task's kind, finish and groups, with no quest", () => {
    expect.hasAssertions();
    expect(toCommissionTask(row, PREFERRED_REGION)).toStrictEqual({
      centerPosition: "Event_10100",
      enterDistance: 40,
      exitDistance: 60,
      finishKind: "Monster",
      finishProgress: 8,
      id: ID,
      kind: "Scene",
      nameTextId: "1001",
      newGroupIds: [133_003_474],
      oldGroupIds: [133_003_170],
      poolId: 1001,
      preferredRegion: PREFERRED_REGION,
      questId: "",
      rewardTier: 2,
    });
  });

  test("should read a quest task the dump leaves its type, finish and center position out of as the defaults", () => {
    expect.hasAssertions();

    const questRow: ExcelDailyTaskRow = {
      cityId: 1,
      enterDistance: 40,
      exitDistance: 60,
      finishProgress: 0,
      id: ID,
      newGroupVec: [],
      oldGroupVec: [],
      poolId: 1001,
      questId: 7,
      taskRewardId: 2,
      titleTextMapHash: 1002,
    };

    expect(toCommissionTask(questRow, PREFERRED_REGION)).toStrictEqual({
      centerPosition: "",
      enterDistance: 40,
      exitDistance: 60,
      finishKind: "None",
      finishProgress: 1,
      id: ID,
      kind: "Quest",
      nameTextId: "1002",
      newGroupIds: [],
      oldGroupIds: [],
      poolId: 1001,
      preferredRegion: PREFERRED_REGION,
      questId: "7",
      rewardTier: 2,
    });
  });

  test("should refuse a finish the maps do not name", () => {
    expect.hasAssertions();
    expect(() =>
      toCommissionTask({ ...row, finishType: "DAILY_FINISH_UNKNOWN" }, PREFERRED_REGION),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 10100, has the type DAILY_TASK_SCENE and the finish DAILY_FINISH_UNKNOWN, which the maps do not name]`,
    );
  });
});
