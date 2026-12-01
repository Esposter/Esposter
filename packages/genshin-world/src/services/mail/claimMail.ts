import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";
import type { MailSave } from "#src/models/mail/MailSave";

import { ADVENTURE_EXP_ITEM_ID } from "#src/services/forging/constants";
import { sumItemCount } from "#src/services/inventory/sumItemCount";
import { checkIsSameHeldMail } from "#src/services/mail/checkIsSameHeldMail";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// The items of one held mail into the bag and the wallet, its Adventure EXP counted for the rank, and that delivery of
// It marked claimed and read. Undefined when that delivery is already claimed or not held, or when the bag cannot take
// All its items whole, so a claim gives its items once or not at all
export const claimMail = (
  state: MailboxState,
  held: MailSave,
  mailRow: Mail,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): MailboxState | undefined => {
  const heldMail = state.mails.find((mail) => checkIsSameHeldMail(mail, held));
  if (heldMail === undefined || heldMail.isClaimed) return undefined;
  const items = mailRow.items.map(({ itemId, quantity }) => ({ count: quantity, id: itemId }));
  const granted = grantRewardItems(state.wallet, state.inventory, items, names, materialDataMap, itemRooms);
  if (granted === undefined) return undefined;
  return {
    gainedAdventureExp: state.gainedAdventureExp + sumItemCount(items, ADVENTURE_EXP_ITEM_ID),
    inventory: granted.inventory,
    mails: state.mails.map((mail) =>
      checkIsSameHeldMail(mail, held) ? { ...mail, isClaimed: true, isRead: true } : mail,
    ),
    wallet: granted.wallet,
  };
};
