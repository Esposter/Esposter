import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { OfferingLevel } from "#src/models/offering/OfferingLevel";

import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// Pays the rewards of the levels an offering reaches, in order, through the one grant every reward goes through. The
// Adventure EXP they give is returned for the Adventure Rank to gain, and what the bag has no room for is returned to
// Be dropped.
export const payOfferingLevels = (
  gainedLevels: OfferingLevel[],
  inventory: Inventory,
  wallet: Wallet,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): { adventureExp: number; inventory: Inventory; overflowItems: DroppedItem[]; wallet: Wallet } => {
  const itemCounts: ItemCount[] = gainedLevels.flatMap(({ rewards }) =>
    rewards.map(({ itemCount, itemId }) => ({ count: itemCount, id: itemId })),
  );
  const granted = grantRewardItems(wallet, inventory, itemCounts, names, materialDataMap, itemRooms);
  return {
    adventureExp: granted.adventureExp,
    inventory: granted.inventory,
    overflowItems: granted.overflow.map(({ count, id }) => ({ count, itemId: id })),
    wallet: granted.wallet,
  };
};
