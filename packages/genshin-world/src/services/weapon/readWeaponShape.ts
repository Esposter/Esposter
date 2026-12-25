import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import { weaponShapeSchema } from "#src/models/weapon/WeaponShape";
import { findGameDataEntry } from "#src/services/data/findGameDataEntry";

// A weapon's held shape `genshin:assets fit weapons --only models` published, by the weapon's id, or none for a weapon
// The game's files pair with no mesh
export const readWeaponShape = (gameDataBaseUrl: string, weaponId: number): Promise<undefined | WeaponShape> =>
  findGameDataEntry(gameDataBaseUrl, "weaponShapes/models", String(weaponId), weaponShapeSchema);
