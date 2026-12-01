import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCount } from "#src/models/inventory/ItemCount";
import type { Wallet } from "#src/models/inventory/Wallet";

// What a reward's items leave: the Adventure EXP they hold, for the Adventure Rank to gain, the bag and the wallet with
// The rest taken in, and each item the bag had no room for, by the count it had none of
export interface RewardGrant {
  adventureExp: number;
  inventory: Inventory;
  overflow: ItemCount[];
  wallet: Wallet;
}
