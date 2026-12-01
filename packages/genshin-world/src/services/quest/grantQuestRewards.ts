import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { QuestRewardItem } from "#src/models/quest/QuestRewardItem";

import { CHARACTER_EXP_ITEM_ID } from "#src/services/inventory/constants";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// The bag and the wallet after a quest's finish pays its rewards in order, each one granted whole or not at all.
// The Adventure EXP they pay is returned for the rank to gain, and the Character EXP for the party's characters to
// Take through their levels. An item the bag cannot take whole is left out, as a catch leaves its overflow out, since
// No mail carries it.
export const grantQuestRewards = (
  rewards: QuestRewardItem[],
  inventory: Inventory,
  wallet: Wallet,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): { adventureExp: number; characterExp: number; inventory: Inventory; wallet: Wallet } => {
  let adventureExp = 0;
  let characterExp = 0;
  let granted = { inventory, wallet };
  for (const { count, itemId } of rewards) {
    if (itemId === CHARACTER_EXP_ITEM_ID) {
      characterExp += count;
      continue;
    }
    const taken = grantRewardItems(
      granted.wallet,
      granted.inventory,
      [{ count, id: itemId }],
      names,
      materialDataMap,
      itemRooms,
    );
    if (taken.overflow.length > 0) continue;
    adventureExp += taken.adventureExp;
    granted = { inventory: taken.inventory, wallet: taken.wallet };
  }
  return { adventureExp, characterExp, ...granted };
};
