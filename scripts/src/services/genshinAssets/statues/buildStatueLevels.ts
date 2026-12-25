import type { ExcelCityLevelupRow } from "#src/models/genshinAssets/statues/ExcelCityLevelupRow";
import type { RegionCityIds } from "genshin-world";

import { readReward } from "#src/services/genshinAssets/rewards/readReward";
import { readRewardMap } from "#src/services/genshinAssets/rewards/readRewardMap";
import { toStatueLevelRow } from "#src/services/genshinAssets/statues/toStatueLevelRow";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// Each region's Statue of The Seven levels, those of its city, each row's reward joined from the reward table,
// Published as one record of the Statue levels dataset a region. The first level of a region from Inazuma on names no
// Reward, and a reward the table does not list is an error, since the level would pay silently wrong
export const buildStatueLevels = (regionCityIds: RegionCityIds): Record<string, unknown> => {
  const rewardMap = readRewardMap();
  const levelRows = readExcelTable<ExcelCityLevelupRow>("CityLevelupConfigData");
  return Object.fromEntries(
    Object.entries(regionCityIds).map(([region, cityId]) => [
      `${GameDataset.StatueLevels}/${region}`,
      levelRows
        .filter((levelRow) => levelRow.cityId === cityId)
        .toSorted((firstLevel, secondLevel) => firstLevel.level - secondLevel.level)
        .map((levelRow) =>
          toStatueLevelRow(
            levelRow,
            levelRow.rewardID ? readReward(rewardMap, levelRow.rewardID, `level ${levelRow.level}`) : undefined,
          ),
        ),
    ]),
  );
};
