import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { MailSave } from "#src/models/mail/MailSave";

// The bag, the wallet and the held mails together, since a claim changes all three at once, with the Adventure EXP the
// Claims gave, which the Adventure Rank takes rather than the wallet
export interface MailboxState {
  gainedAdventureExp: number;
  inventory: Inventory;
  mails: MailSave[];
  wallet: Wallet;
}
