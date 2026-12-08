import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { getWeaponIconOutlines } from "#src/services/genshinAssets/fit/getWeaponIconOutlines";
import { readPngNames } from "#src/services/genshinAssets/shared/readPngNames";
import { WEAPON_ICON_DIRECTORY } from "#src/services/genshinAssets/weapons/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameDataset } from "genshin-world/definitions";

// Every table weapon whose exported icon is painted, as the loops round where it is painted in the icon's own unit
// Square, published under one key by the weapon's id: the key the bag reads a weapon's outline by. A weapon whose icon
// Is painted nowhere has no outline and is counted in the notes
export const fitWeaponIcons = async (): Promise<GameDataBuild> => {
  if (readPngNames(WEAPON_ICON_DIRECTORY).length === 0)
    throw new InvalidOperationError(Operation.Read, WEAPON_ICON_DIRECTORY, "holds no icon: run weapon-icons first");
  const rows = readExcelTable<ExcelWeaponRow>(WEAPON_TABLE_NAME);
  const outlines = await getWeaponIconOutlines(rows, WEAPON_ICON_DIRECTORY);
  const outlineCount = Object.keys(outlines).length;
  const loopCount = Object.values(outlines).reduce((sum, loops) => sum + loops.length, 0);
  return {
    notes: [
      `${outlineCount} weapon icon outlines fitted, ${loopCount} loops in all`,
      `${rows.length - outlineCount} weapon rows with no painted icon`,
    ],
    objects: { [`${GameDataset.WeaponShapes}/icons`]: outlines },
  };
};
