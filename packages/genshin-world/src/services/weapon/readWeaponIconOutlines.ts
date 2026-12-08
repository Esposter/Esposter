import type { WeaponIconOutlines } from "#src/models/weapon/WeaponIconOutlines";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { weaponIconOutlinesSchema } from "#src/models/weapon/WeaponIconOutlines";
import { readGameData } from "#src/services/data/readGameData";

// The weapon icons' outlines `genshin:assets fit weapons --only icons` published, each by its weapon's id
export const readWeaponIconOutlines = (gameDataBaseUrl: string): Promise<WeaponIconOutlines> =>
  readGameData(gameDataBaseUrl, GameDataKeys.weaponShapes.icons, weaponIconOutlinesSchema);
