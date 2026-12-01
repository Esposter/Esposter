import type { ExcelGcgCardRow } from "#src/models/genshinAssets/gcg/ExcelGcgCardRow";
import type { GcgWeaponKind } from "genshin-world";

import { findTagSuffix } from "#src/services/genshinAssets/gcg/findTagSuffix";
import { toWeaponKind } from "#src/services/genshinAssets/gcg/toWeaponKind";

// A weapon card names its weapon kind, the tag's suffix as a character's weapon is named, and any other card names none
export const toCardWeapon = ({ id, tagList }: ExcelGcgCardRow): { weapon?: GcgWeaponKind } => {
  const weaponSuffix = findTagSuffix(tagList, "GCG_TAG_WEAPON_");
  return weaponSuffix === undefined ? {} : { weapon: toWeaponKind(weaponSuffix, id) };
};
