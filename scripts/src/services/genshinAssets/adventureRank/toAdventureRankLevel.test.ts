import type { ExcelRewardRow } from "#src/models/genshinAssets/rewards/ExcelRewardRow";

import { toAdventureRankLevel } from "#src/services/genshinAssets/adventureRank/toAdventureRankLevel";
import { describe, expect, test } from "vitest";

describe(toAdventureRankLevel, () => {
  const REWARD_ID = 1;
  const MORA_ID = 2;
  const OTHER_ITEM_ID = 3;
  const rewardMap = new Map<number, ExcelRewardRow>([
    [
      REWARD_ID,
      {
        rewardId: REWARD_ID,
        rewardItemList: [
          { itemCount: 1, itemId: MORA_ID },
          { itemCount: 0, itemId: 0 },
          { itemCount: 2, itemId: OTHER_ITEM_ID },
        ],
      },
    ],
  ]);

  test("a rank's reward is its reward row's items with the empty slots dropped", () => {
    expect.hasAssertions();
    expect(
      toAdventureRankLevel({ exp: 500, expeditionLimitAdd: 0, level: 2, rewardId: REWARD_ID }, rewardMap),
    ).toStrictEqual({
      exp: 500,
      level: 2,
      rewardItems: [
        { count: 1, itemId: MORA_ID },
        { count: 2, itemId: OTHER_ITEM_ID },
      ],
    });
  });

  test("a rank with no reward id has no reward items", () => {
    expect.hasAssertions();
    expect(toAdventureRankLevel({ exp: 0, expeditionLimitAdd: 0, level: 1, rewardId: 0 }, rewardMap)).toStrictEqual({
      exp: 0,
      level: 1,
      rewardItems: [],
    });
  });
});
