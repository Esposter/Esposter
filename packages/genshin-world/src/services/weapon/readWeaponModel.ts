import type { WeaponModel } from "#src/models/weapon/WeaponModel";

import { weaponModelSchema } from "#src/models/weapon/WeaponModel";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";

// A weapon's held shape `genshin:assets fit weapons --only models` published, by the weapon's id, or none for a weapon
// The game's files pair with no mesh
export const readWeaponModel = async (gameDataBaseUrl: string, weaponId: number): Promise<undefined | WeaponModel> => {
  const index = await readGameDataIndex(gameDataBaseUrl, "weaponShapes/models");
  return Object.hasOwn(index, weaponId)
    ? readGameDataEntry(gameDataBaseUrl, "weaponShapes/models", String(weaponId), weaponModelSchema)
    : undefined;
};
