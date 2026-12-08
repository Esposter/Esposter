import type { ExcelHomeWorldFurnitureRow } from "#src/models/genshinAssets/home/ExcelHomeWorldFurnitureRow";

import { FISH_FURNITURE_TYPES, FURNITURE_TABLE_NAME } from "#src/services/genshinAssets/home/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// The load each furnishing takes up in its area, from the game's furnishing table, as one record of the home dataset:
// Each furnishing by its item id, with the load of its first copy and of each further copy, sorted by that id. A fish
// Takes no load of its own, its pond carrying it, so each fish is written with a zero load
export const buildHomeFurnishings = (): Record<string, unknown> => ({
  [`${GameDataset.Home}/furnishings`]: readExcelTable<ExcelHomeWorldFurnitureRow>(FURNITURE_TABLE_NAME)
    .flatMap(({ cost, discountCost, id, specialFurnitureType }) => {
      if (specialFurnitureType !== undefined && FISH_FURNITURE_TYPES.includes(specialFurnitureType))
        return [{ discountLoad: 0, itemId: id, load: 0 }];
      return cost === undefined || discountCost === undefined
        ? []
        : [{ discountLoad: discountCost, itemId: id, load: cost }];
    })
    .toSorted((firstFurnishing, secondFurnishing) => firstFurnishing.itemId - secondFurnishing.itemId),
});
