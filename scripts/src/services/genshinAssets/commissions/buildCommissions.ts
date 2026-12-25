import type { ExcelCityTaskOpenRow } from "#src/models/genshinAssets/commissions/ExcelCityTaskOpenRow";
import type { ExcelDailyTaskLevelRow } from "#src/models/genshinAssets/commissions/ExcelDailyTaskLevelRow";
import type { ExcelDailyTaskRewardRow } from "#src/models/genshinAssets/commissions/ExcelDailyTaskRewardRow";
import type { ExcelDailyTaskRow } from "#src/models/genshinAssets/commissions/ExcelDailyTaskRow";
import type { ExcelRewardPreviewRow } from "#src/models/genshinAssets/shared/ExcelRewardPreviewRow";
import type { RegionId, RewardItem } from "genshin-world";

import { checkLevelBands } from "#src/services/genshinAssets/commissions/checkLevelBands";
import { toCommissionTask } from "#src/services/genshinAssets/commissions/toCommissionTask";
import { toPreviewItems } from "#src/services/genshinAssets/rewards/toPreviewItems";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { COMMISSION_RANK_BAND_COUNT, commissionSliceSchema, GameDataset } from "genshin-world/definitions";

// Every region's daily tasks from the dump: each task, every reward tier's items by Adventure Rank band, and the items
// Of Katheryne's bonus by band, which each region's record shares. Every preview is read through the reward table, and
// Each band's items are the preview's items with a count drawn from its range, so the world's claim draws them.
// Published as one record a region, each task filed under the region its city is named for, with the main quest its
// City opens with when the dump names one, and a city no region is named for left out
export const buildCommissions = (cityRegionMap: ReadonlyMap<number, RegionId>): Record<string, unknown> => {
  const previewIdRowMap = new Map(
    readExcelTable<ExcelRewardPreviewRow>("RewardPreviewExcelConfigData").map((preview) => [preview.id, preview]),
  );
  const toBandItems = (previewId: number, owner: string): RewardItem[] => {
    const preview = previewIdRowMap.get(previewId);
    if (!preview)
      throw new InvalidOperationError(
        Operation.Read,
        owner,
        `names reward preview ${previewId}, which the table does not hold`,
      );
    return toPreviewItems(preview);
  };
  const levelRows = readExcelTable<ExcelDailyTaskLevelRow>("DailyTaskLevelExcelConfigData").toSorted(
    (firstRow, secondRow) => firstRow.ID - secondRow.ID,
  );
  checkLevelBands(levelRows);
  const bonuses = levelRows.map(({ ID, scorePreviewRewardId }) =>
    toBandItems(scorePreviewRewardId, `Katheryne's bonus band ${ID}`),
  );
  const rewardTiers = readExcelTable<ExcelDailyTaskRewardRow>("DailyTaskRewardExcelConfigData")
    .map(({ dropVec, ID }) => {
      if (dropVec.length !== COMMISSION_RANK_BAND_COUNT)
        throw new InvalidOperationError(
          Operation.Read,
          `reward tier ${ID}`,
          `has ${dropVec.length} bands, not ${COMMISSION_RANK_BAND_COUNT}`,
        );
      return {
        bands: dropVec.map(({ previewRewardId }) => toBandItems(previewRewardId, `reward tier ${ID}`)),
        tier: ID,
      };
    })
    .toSorted((firstTier, secondTier) => firstTier.tier - secondTier.tier);
  const openingQuestIdMap = new Map(
    readExcelTable<ExcelCityTaskOpenRow>("CityTaskOpenExcelConfigData").map(({ cityId, questId }) => [
      cityRegionMap.get(cityId),
      questId,
    ]),
  );
  const rows = readExcelTable<ExcelDailyTaskRow>("DailyTaskExcelConfigData");
  return Object.fromEntries(
    Array.from(new Set(cityRegionMap.values()), (region) => {
      const tasks = rows
        .filter((row) => cityRegionMap.get(row.cityId) === region)
        .map((row) => toCommissionTask(row, region))
        .toSorted((firstTask, secondTask) => firstTask.id - secondTask.id);
      const openingQuestId = openingQuestIdMap.get(region);
      return [
        `${GameDataset.Commissions}/${region}`,
        commissionSliceSchema.parse({ bonuses, openingQuestId, rewardTiers, tasks }),
      ];
    }),
  );
};
