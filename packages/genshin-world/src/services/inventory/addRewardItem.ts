import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";

import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import { WALLET_ITEM_IDS } from "#src/services/inventory/constants";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { getWalletCurrency } from "#src/services/inventory/getWalletCurrency";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The bag and the wallet after one item is taken in as the game gives it, a destroy's return or a reward's item: a
// Wallet currency into the wallet, any other item into the bag through its add path, which takes as many of it as the
// Bag has room for. What the bag has no room for is returned as `overflow`, so a caller that takes an item only whole
// Refuses it when that is not zero
export const addRewardItem = (
  { inventory, wallet }: { inventory: Inventory; wallet: Wallet },
  { count, id }: ItemCount,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): { inventory: Inventory; overflow: number; wallet: Wallet } => {
  if (!WALLET_ITEM_IDS.includes(id)) {
    const addition = addInventoryItem(inventory, getItemDefinition(id, names, materialDataMap), count, itemRooms);
    return { inventory: addition.inventory, overflow: addition.overflow, wallet };
  }
  const currency = getWalletCurrency(id);
  if (currency === undefined) throw new InvalidOperationError(Operation.Update, addRewardItem.name, String(id));
  return { inventory, overflow: 0, wallet: { ...wallet, [currency]: wallet[currency] + count } };
};
