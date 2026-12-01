import type { Character } from "#src/models/character/Character";
import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { Party } from "#src/models/party/Party";
import type { RewardRouting } from "#src/models/reward/RewardRouting";

import { gainDeployedCompanionshipExp } from "#src/services/reward/gainDeployedCompanionshipExp";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// The state after a commission claim's rewards are granted: the Adventure EXP its items hold, for the rank to gain, the
// Companionship EXP its items hold given to the deployed team, and the rest of its items taken in through the one grant
// Every reward goes through. Undefined where the bag cannot take an item whole, so nothing is granted or recorded
export const routeCommissionClaim = (
  characters: readonly Character[],
  items: readonly ItemCount[],
  friendshipLevels: FriendshipLevels,
  inventory: Inventory,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  names: Readonly<Record<string, string>>,
  party: Party,
  wallet: Wallet,
  itemRooms: ItemCategoryRoomMap,
): RewardRouting | undefined => {
  const granted = grantRewardItems(wallet, inventory, items, names, materialDataMap, itemRooms);
  if (granted.overflow.length > 0) return undefined;
  return {
    adventureExp: granted.adventureExp,
    characters: gainDeployedCompanionshipExp(characters, items, party, friendshipLevels),
    inventory: granted.inventory,
    wallet: granted.wallet,
  };
};
