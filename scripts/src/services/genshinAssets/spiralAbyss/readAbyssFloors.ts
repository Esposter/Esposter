import type { ExcelTowerFloorRow } from "#src/models/genshinAssets/spiralAbyss/ExcelTowerFloorRow";
import type { ExcelTowerLevelRow } from "#src/models/genshinAssets/spiralAbyss/ExcelTowerLevelRow";
import type { AbyssFloor } from "genshin-world";

import { TOWER_FLOOR_TABLE_NAME } from "#src/services/genshinAssets/spiralAbyss/constants";
import { toAbyssFloor } from "#src/services/genshinAssets/spiralAbyss/toAbyssFloor";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";

// The Spiral Abyss's floors with their chambers, read from the tower's floor table against the level rows given, in
// Ascending order of the floor's id
export const readAbyssFloors = (levelRows: ExcelTowerLevelRow[]): AbyssFloor[] =>
  readExcelTable<ExcelTowerFloorRow>(TOWER_FLOOR_TABLE_NAME)
    .map((row) =>
      toAbyssFloor(
        row,
        levelRows.filter(({ levelGroupId }) => levelGroupId === row.levelGroupId),
      ),
    )
    .toSorted((firstFloor, secondFloor) => firstFloor.id - secondFloor.id);
