import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import { weaponShapeSchema } from "#src/models/weapon/WeaponShape";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";

// A weapon's held shape `genshin:assets fit weapons --only models` published, by the weapon's id, or none for a weapon
// The game's files pair with no mesh
export const readWeaponShape = async (gameDataBaseUrl: string, weaponId: number): Promise<undefined | WeaponShape> => {
  const index = await readGameDataIndex(gameDataBaseUrl, "weaponShapes/models");
  return Object.hasOwn(index, weaponId)
    ? readGameDataEntry(gameDataBaseUrl, "weaponShapes/models", String(weaponId), weaponShapeSchema)
    : undefined;
};
