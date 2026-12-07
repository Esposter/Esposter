import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { WeaponData } from "#src/models/weapon/WeaponData";
import type { InventoryWeaponDetails } from "genshin-interface";
import type { GameText } from "genshin-text";

import { getBagWeapon } from "#src/services/weapon/getBagWeapon";
import { getWeaponDetails } from "#src/services/weapon/getWeaponDetails";
import { ItemCategory } from "genshin-interface";

// The detail panel's words for each weapon the bag holds whose game data is read, by the entry's id
export const getBagWeaponDetails = (
  items: readonly InventoryItem[],
  weaponDataMap: ReadonlyMap<number, WeaponData>,
  weaponGrowCurveMap: ReadonlyMap<string, readonly number[]>,
  gameText: GameText,
  nameText: Readonly<Record<string, string>>,
): Record<string, InventoryWeaponDetails> =>
  Object.fromEntries(
    items.flatMap((item): [string, InventoryWeaponDetails][] => {
      const weaponData =
        item.definition.category === ItemCategory.Weapon ? weaponDataMap.get(item.definition.id) : undefined;
      if (!weaponData) return [];
      const weapon = getBagWeapon(items, item.id);
      return [[String(item.id), getWeaponDetails(weapon, weaponData, weaponGrowCurveMap, gameText, nameText)]];
    }),
  );
