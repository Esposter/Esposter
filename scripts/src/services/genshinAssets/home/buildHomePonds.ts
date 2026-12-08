import type { ExcelHomeWorldFurnitureRow } from "#src/models/genshinAssets/home/ExcelHomeWorldFurnitureRow";

import { FURNITURE_TABLE_NAME, POND_FISH_LIMIT_MAP } from "#src/services/genshinAssets/home/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// The fish each pond holds at most, from the game's furnishing table, as one record of the home dataset: each pond by
// Its item id, sorted by that id. A pond whose type names no count is left out
export const buildHomePonds = (): Record<string, unknown> => ({
  [`${GameDataset.Home}/ponds`]: readExcelTable<ExcelHomeWorldFurnitureRow>(FURNITURE_TABLE_NAME)
    .flatMap(({ id, specialFurnitureType }) => {
      const fishLimit = specialFurnitureType === undefined ? undefined : POND_FISH_LIMIT_MAP[specialFurnitureType];
      return fishLimit === undefined ? [] : [{ fishLimit, itemId: id }];
    })
    .toSorted((firstPond, secondPond) => firstPond.itemId - secondPond.itemId),
});
