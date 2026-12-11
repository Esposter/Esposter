import type { Character } from "#src/models/character/Character";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { MailSave } from "#src/models/mail/MailSave";

// The roster, the bag, the wallet and the held mails together, since a claim changes all four at once, with the
// Adventure EXP the claims gave, which the Adventure Rank takes rather than the wallet
export interface MailboxState {
  characters: Character[];
  gainedAdventureExp: number;
  inventory: Inventory;
  mails: MailSave[];
  wallet: Wallet;
}
