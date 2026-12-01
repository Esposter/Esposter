import { createAchievement } from "#src/models/achievement/createAchievement.test";
import { checkIsAchievementCategoryComplete } from "#src/services/achievement/checkIsAchievementCategoryComplete";
import { describe, expect, test } from "vitest";

describe(checkIsAchievementCategoryComplete, () => {
  const CATEGORY_ID = 1;
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const achievement = createAchievement({ categoryId: CATEGORY_ID });
  const otherAchievement = createAchievement({ categoryId: CATEGORY_ID + 1, id: 2 });

  test("should be complete only once every achievement of its category is finished", () => {
    expect.hasAssertions();
    expect(checkIsAchievementCategoryComplete(CATEGORY_ID, [achievement, otherAchievement], new Map())).toBe(false);
    expect(
      checkIsAchievementCategoryComplete(
        CATEGORY_ID,
        [achievement, otherAchievement],
        new Map([[achievement.id, { count: 1, finishedAt: EPOCH }]]),
      ),
    ).toBe(true);
  });

  test("should never be complete for a category with no achievement", () => {
    expect.hasAssertions();
    expect(checkIsAchievementCategoryComplete(CATEGORY_ID, [otherAchievement], new Map())).toBe(false);
  });
});
