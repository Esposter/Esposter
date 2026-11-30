import type { ItemCount } from "#src/models/inventory/ItemCount";

import { computeWeeklyBossRow } from "#src/services/bosses/computeWeeklyBossRow";
import {
  WEEKLY_BOSS_BILLET_CHANCE,
  WEEKLY_BOSS_BILLET_ITEM_IDS,
  WEEKLY_BOSS_DREAM_SOLVENT_CHANCE,
  WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID,
  WEEKLY_BOSS_GEM_AVERAGES,
  WEEKLY_BOSS_GEM_ITEM_IDS,
  WEEKLY_BOSS_MORA,
  WEEKLY_BOSS_TALENT_DROPS,
  WEEKLY_BOSS_TALENT_ITEM_IDS,
} from "#src/services/bosses/constants";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { takeOne, takeRandom } from "@esposter/shared";

// What a weekly boss's claim pays at a World Level: its Mora, a talent count of one of Dvalin's Plume, Claw and Sigh,
// One Northlander billet and one Dream Solvent where `random` falls under their chances, and each star tier's Ascension
// Gem at the count its average rounds to at random. A row paying no talent material pays none, and no talent item is
// Drawn
export const drawWeeklyBossReward = (worldLevel: number, random: () => number): ItemCount[] => {
  const row = computeWeeklyBossRow(worldLevel);
  const { chance, count } = takeOne(WEEKLY_BOSS_TALENT_DROPS, row);
  const talentCount = count + (random() < chance ? 1 : 0);
  const rewards: ItemCount[] = [{ count: takeOne(WEEKLY_BOSS_MORA, row), id: MORA_ITEM_ID }];
  if (talentCount > 0) rewards.push({ count: talentCount, id: takeRandom(WEEKLY_BOSS_TALENT_ITEM_IDS, random) });
  if (random() < WEEKLY_BOSS_BILLET_CHANCE)
    rewards.push({ count: 1, id: takeRandom(WEEKLY_BOSS_BILLET_ITEM_IDS, random) });
  for (const [tier, average] of takeOne(WEEKLY_BOSS_GEM_AVERAGES, row).entries()) {
    const gemCount = Math.floor(average + random());
    if (gemCount > 0)
      rewards.push({ count: gemCount, id: takeRandom(takeOne(WEEKLY_BOSS_GEM_ITEM_IDS, tier), random) });
  }

  if (random() < WEEKLY_BOSS_DREAM_SOLVENT_CHANCE) rewards.push({ count: 1, id: WEEKLY_BOSS_DREAM_SOLVENT_ITEM_ID });
  return rewards;
};
