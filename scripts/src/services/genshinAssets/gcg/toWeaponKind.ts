import { invalidRead } from "#src/services/genshinAssets/gcg/invalidRead";
import { GcgWeaponKind } from "genshin-world/definitions";
import { z } from "zod";

// The weapon kind a weapon tag's suffix names, and an invalid read for a suffix no weapon kind names
export const toWeaponKind = (weaponSuffix: string, rowId: number): GcgWeaponKind => {
  const result = z.enum(GcgWeaponKind).safeParse(weaponSuffix);
  if (!result.success) throw invalidRead(`row ${rowId} names no weapon kind ${weaponSuffix}`);
  return result.data;
};
