import type { GcgWeaponKind } from "genshin-world";

import { GcgWeaponTagKindMap } from "#src/services/genshinAssets/gcg/constants";
import { invalidRead } from "#src/services/genshinAssets/gcg/invalidRead";

// The weapon kind a weapon tag's suffix names, and an invalid read for a suffix no weapon kind names
export const toWeaponKind = (weaponSuffix: string, rowId: number): GcgWeaponKind => {
  const weaponKind = GcgWeaponTagKindMap.get(weaponSuffix);
  if (weaponKind === undefined) throw invalidRead(`row ${rowId} names no weapon kind ${weaponSuffix}`);
  return weaponKind;
};
