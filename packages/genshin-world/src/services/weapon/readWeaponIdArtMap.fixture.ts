import type { WeaponData } from "#src/models/weapon/WeaponData";
import type { ItemArtRegion } from "genshin-interface";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { getWeaponData } from "#src/services/weapon/getWeaponData";
import { readWeaponIcon } from "#src/services/weapon/readWeaponIcon";
import { toWeaponArt } from "#src/services/weapon/toWeaponArt";

// The art of each weapon a screen's fixture lists, by the weapon's id, as the world reads it once the screen is open
export const readWeaponIdArtMap = async (
  weaponIds: readonly number[],
  weaponDataMap: ReadonlyMap<number, WeaponData>,
): Promise<Map<number, ItemArtRegion[]>> => {
  const entries = await Promise.all(
    Array.from(new Set(weaponIds), async (id): Promise<[number, ItemArtRegion[]][]> => {
      const icon = await readWeaponIcon(GAME_DATA_LOCAL_BASE_URL, id);
      return icon ? [[id, toWeaponArt(icon, getWeaponData(weaponDataMap, id).weaponType)]] : [];
    }),
  );
  return new Map(entries.flat());
};
