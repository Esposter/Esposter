import {
  WEEKLY_BOSS_BILLET_ITEM_IDS,
  WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID,
  WEEKLY_BOSS_GEM_ITEM_IDS,
  WEEKLY_BOSS_MORA,
  WEEKLY_BOSS_TALENT_ITEM_IDS,
} from "#src/services/bosses/constants";
import { drawWeeklyBossReward } from "#src/services/bosses/drawWeeklyBossReward";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

// A random draw that always returns the value given, so each chance lands or misses as the value is set against it
const constantRandom = (value: number) => (): number => value;

describe(drawWeeklyBossReward, () => {
  const LOWEST_WORLD_LEVEL = 0;
  const DOMAIN_LEVEL_THREE_WORLD_LEVEL = 3;
  const HIGHEST_WORLD_LEVEL = 9;

  test("a claim at the lowest row pays its Mora, its gems, and the billet and Dream Solvent when their chances land", () => {
    expect.hasAssertions();

    expect(drawWeeklyBossReward(LOWEST_WORLD_LEVEL, constantRandom(0))).toStrictEqual([
      { count: takeOne(WEEKLY_BOSS_MORA, 0), id: MORA_ITEM_ID },
      { count: 1, id: takeOne(WEEKLY_BOSS_BILLET_ITEM_IDS, 0) },
      { count: 2, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 0), 0) },
      { count: 1, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 1), 0) },
      { count: 1, id: WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID },
    ]);
  });

  test("a claim pays no billet or Dream Solvent when their chances miss, and rounds each gem's average up on a high roll", () => {
    expect.hasAssertions();

    expect(drawWeeklyBossReward(LOWEST_WORLD_LEVEL, constantRandom(0.99))).toStrictEqual([
      { count: takeOne(WEEKLY_BOSS_MORA, 0), id: MORA_ITEM_ID },
      { count: 3, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 0), 2) },
      { count: 2, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 1), 2) },
    ]);
  });

  test("domain Level III pays one talent material at its provisional chance, which the game's preview lists from III", () => {
    expect.hasAssertions();

    expect(drawWeeklyBossReward(DOMAIN_LEVEL_THREE_WORLD_LEVEL, constantRandom(0))).toStrictEqual([
      { count: takeOne(WEEKLY_BOSS_MORA, 2), id: MORA_ITEM_ID },
      { count: 1, id: takeOne(WEEKLY_BOSS_TALENT_ITEM_IDS, 0) },
      { count: 1, id: takeOne(WEEKLY_BOSS_BILLET_ITEM_IDS, 0) },
      { count: 2, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 0), 0) },
      { count: 1, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 1), 0) },
      { count: 1, id: WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID },
    ]);
  });

  test("the highest row pays its guaranteed talent materials, one more on a chance that lands, and every gem tier", () => {
    expect.hasAssertions();

    expect(drawWeeklyBossReward(HIGHEST_WORLD_LEVEL, constantRandom(0.99))).toStrictEqual([
      { count: takeOne(WEEKLY_BOSS_MORA, 5), id: MORA_ITEM_ID },
      { count: 2, id: takeOne(WEEKLY_BOSS_TALENT_ITEM_IDS, 2) },
      { count: 4, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 0), 2) },
      { count: 3, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 1), 2) },
      { count: 1, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 2), 2) },
      { count: 1, id: takeOne(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, 3), 2) },
    ]);
  });
});
