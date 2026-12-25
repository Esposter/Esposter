import type { WeaponIcon } from "#src/models/weapon/WeaponIcon";

import { weaponIconSchema } from "#src/models/weapon/WeaponIcon";
import { findGameDataEntry } from "#src/services/data/findGameDataEntry";

// A weapon's icon `genshin:assets fit weapons --only icons` published, by the weapon's id, or none for a weapon with no
// Icon or no held mesh to colour it by
export const readWeaponIcon = (gameDataBaseUrl: string, weaponId: number): Promise<undefined | WeaponIcon> =>
  findGameDataEntry(gameDataBaseUrl, "weaponShapes/icons", String(weaponId), weaponIconSchema);
