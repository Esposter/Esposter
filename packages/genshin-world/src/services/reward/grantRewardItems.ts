import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { RewardGrant } from "#src/models/reward/RewardGrant";

import { ADVENTURE_EXP_ITEM_ID } from "#src/services/forging/constants";
import { addRewardItem } from "#src/services/inventory/addRewardItem";
import { COMPANIONSHIP_EXP_ITEM_ID } from "#src/services/originalResin/constants";

// The one grant every reward's items go through. The Adventure EXP they hold is counted for the caller to gain at the
// Adventure Rank, and is not put in the bag. The Companionship EXP is left out, since no grant pays it. Every other
// Item goes into the wallet or the bag, the bag taking as many of it as it has room for, and what it has none of is
// Returned in `overflow`. A caller that takes its items only whole discards the grant when `overflow` is not empty
export const grantRewardItems = (
  wallet: Wallet,
  inventory: Inventory,
  rewards: readonly ItemCount[],
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): RewardGrant => {
  const overflow: ItemCount[] = [];
  let adventureExp = 0;
  let grantedInventory = inventory;
  let grantedWallet = wallet;
  for (const reward of rewards) {
    if (reward.id === COMPANIONSHIP_EXP_ITEM_ID) continue;
    if (reward.id === ADVENTURE_EXP_ITEM_ID) {
      adventureExp += reward.count;
      continue;
    }
    const added = addRewardItem(
      { inventory: grantedInventory, wallet: grantedWallet },
      reward,
      names,
      materialDataMap,
      itemRooms,
    );
    grantedInventory = added.inventory;
    grantedWallet = added.wallet;
    if (added.overflow > 0) overflow.push({ count: added.overflow, id: reward.id });
  }
  return { adventureExp, inventory: grantedInventory, overflow, wallet: grantedWallet };
};
