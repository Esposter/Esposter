import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { PartyMember } from "#src/models/party/PartyMember";
import type { AbyssChallenge } from "#src/models/spiralAbyss/AbyssChallenge";
import type { AbyssChamber } from "#src/models/spiralAbyss/AbyssChamber";
import type { AbyssClearSettlement } from "#src/models/spiralAbyss/AbyssClearSettlement";
import type { AbyssFloor } from "#src/models/spiralAbyss/AbyssFloor";
import type { AbyssFloorReward } from "#src/models/spiralAbyss/AbyssFloorReward";
import type { AbyssProgress } from "#src/models/spiralAbyss/AbyssProgress";

import { claimRewards } from "#src/services/reward/claimRewards";
import { recordAbyssChamberClear } from "#src/services/spiralAbyss/recordAbyssChamberClear";

// A chamber's clear recorded and its first-time rewards claimed together.
// A bag with no room for the rewards refuses the whole claim.
// The clear then records nothing and is settled again the next time the chamber is cleared.
export const settleAbyssClear = ({
  challenge,
  chamber,
  characterIdMemberMap,
  floor,
  inventory,
  itemRooms,
  materialDataMap,
  names,
  progress,
  reward,
  rewardItems,
  wallet,
}: {
  challenge: AbyssChallenge;
  chamber: AbyssChamber;
  characterIdMemberMap: ReadonlyMap<number, PartyMember>;
  floor: AbyssFloor;
  inventory: Inventory;
  itemRooms: ItemCategoryRoomMap;
  materialDataMap: ReadonlyMap<number, MaterialData>;
  names: Readonly<Record<string, string>>;
  progress: AbyssProgress;
  reward: AbyssFloorReward;
  rewardItems: Readonly<Record<string, DroppedItem[]>>;
  wallet: Wallet;
}): AbyssClearSettlement | undefined => {
  const recorded = recordAbyssChamberClear(progress, floor, chamber, challenge, reward, characterIdMemberMap);
  const claim = claimRewards(
    recorded.givenRewardIds,
    rewardItems,
    inventory,
    wallet,
    names,
    materialDataMap,
    itemRooms,
  );
  if (claim === undefined) return undefined;
  else return { carry: recorded.carry, inventory: claim.inventory, progress: recorded.progress, wallet: claim.wallet };
};
