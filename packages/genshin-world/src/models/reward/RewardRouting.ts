import type { Character } from "#src/models/character/Character";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";

// What a claim's rewards leave where they are kept: the Adventure EXP the claim gives, for the rank to gain, the
// Characters with the Companionship EXP granted to the deployed team, the bag with its items taken in, and the wallet
// With its Mora
export interface RewardRouting {
  adventureExp: number;
  characters: Character[];
  inventory: Inventory;
  wallet: Wallet;
}
