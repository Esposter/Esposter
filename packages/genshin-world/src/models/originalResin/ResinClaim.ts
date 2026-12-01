import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";

// A claim's result: the Adventure EXP the claim gives, for the rank to gain, and the bag and the wallet with the
// Claim's resin or Condensed Resin spent and its rewards taken in
export interface ResinClaim {
  adventureExp: number;
  inventory: Inventory;
  wallet: Wallet;
}
