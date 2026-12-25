import type { WeaponIconItem } from "#src/models/genshinAssets/fit/WeaponIconItem";
import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { WeaponIcon } from "genshin-world";

import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { runFitShards } from "#src/services/genshinAssets/fit/runFitShards";
import { readPngNames } from "#src/services/genshinAssets/shared/readPngNames";
import { WEAPON_ICON_DIRECTORY } from "#src/services/genshinAssets/weapons/constants";
import { readWeaponMeshMap } from "#src/services/genshinAssets/weapons/readWeaponMeshMap";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameDataset } from "genshin-world/definitions";

const CATALYST_WEAPON_TYPE = "WEAPON_CATALYST";
// Every table weapon whose icon is exported and whose held mesh is known, as the flat regions its icon is drawn from,
// Each weapon an entry of one index by its row's id, so the bag fetches the icons of the weapons it holds alone. The
// Regions are coloured by the published shapes, so the models are published first
export const fitWeaponIcons = async (): Promise<GameDataBuild> => {
  const names = new Set(readPngNames(WEAPON_ICON_DIRECTORY));
  if (names.size === 0)
    throw new InvalidOperationError(Operation.Read, WEAPON_ICON_DIRECTORY, "holds no icon: run weapon-icons first");
  const rows = readExcelTable<ExcelWeaponRow>(WEAPON_TABLE_NAME);
  const { weaponIdMeshMap } = await readWeaponMeshMap();
  const items = rows
    .filter(({ icon, id }) => names.has(icon) && Object.hasOwn(weaponIdMeshMap, id))
    .map(({ icon, id, weaponType }): WeaponIconItem => ({ icon, id, isCatalyst: weaponType === CATALYST_WEAPON_TYPE }));
  const icons = await runFitShards<[id: number, icon: WeaponIcon]>(
    new URL("weaponIconWorker.ts", import.meta.url),
    WEAPON_ICON_DIRECTORY,
    items,
  );
  const drawnIcons = icons
    .filter(([, { regions }]) => regions.length > 0)
    .toSorted(([first], [second]) => first - second);
  return {
    indexes: { [`${GameDataset.WeaponShapes}/icons`]: Object.fromEntries(drawnIcons) },
    notes: [
      `${drawnIcons.length} weapon icons fitted, ${drawnIcons.reduce((sum, [, { regions }]) => sum + regions.length, 0)} regions in all`,
      `${rows.length - drawnIcons.length} weapon rows with no painted icon or no held mesh`,
    ],
    objects: {},
  };
};
