import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ResinClaim } from "#src/models/originalResin/ResinClaim";
import type { ResinCost } from "#src/models/originalResin/ResinCost";
import type { ResinParam } from "#src/models/originalResin/ResinParam";

import { CONDENSED_RESIN_ITEM_ID } from "#src/services/crafting/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { takeInventoryItems } from "#src/services/inventory/takeInventoryItems";
import { ADVENTURE_EXP_PER_RESIN } from "#src/services/originalResin/constants";
import { spendOriginalResin } from "#src/services/originalResin/spendOriginalResin";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// The one claim every resin reward goes through, whatever challenge pays it: a cost of Original Resin, or of Condensed
// Resin where its count is above zero, and the reward list the challenge drew. The Original Resin spent gives its
// Adventure EXP, and the reward list is granted through the one grant every reward goes through. That grant's own
// Adventure EXP is not paid, since a preview's Adventure EXP item is the EXP of the resin spent. Undefined where the
// Cost is not held, or the bag cannot take every item whole, which keeps the resin or the Condensed Resin in hand
export const claimResinReward = (
  wallet: Wallet,
  inventory: Inventory,
  cost: ResinCost,
  rewards: ItemCount[],
  now: Temporal.Instant,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  resinParam: ResinParam,
  itemRooms: ItemCategoryRoomMap,
): ResinClaim | undefined => {
  const isCondensed = cost.condensedResinCount > 0;
  if (isCondensed && countInventoryItem(inventory.items, CONDENSED_RESIN_ITEM_ID) < cost.condensedResinCount)
    return undefined;
  const spentWallet = isCondensed ? wallet : spendOriginalResin(wallet, cost.resin, now, resinParam);
  if (!spentWallet) return undefined;
  const spentInventory = isCondensed
    ? { ...inventory, items: takeInventoryItems(inventory.items, CONDENSED_RESIN_ITEM_ID, cost.condensedResinCount) }
    : inventory;
  const granted = grantRewardItems(spentWallet, spentInventory, rewards, names, materialDataMap, itemRooms);
  if (granted.overflow.length > 0) return undefined;
  return {
    adventureExp: isCondensed ? 0 : cost.resin * ADVENTURE_EXP_PER_RESIN,
    inventory: granted.inventory,
    wallet: granted.wallet,
  };
};
