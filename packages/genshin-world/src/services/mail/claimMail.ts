import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";
import type { MailSave } from "#src/models/mail/MailSave";
import type { Party } from "#src/models/party/Party";

import { checkIsClaimable } from "#src/services/mail/checkIsClaimable";
import { checkIsSameHeldMail } from "#src/services/mail/checkIsSameHeldMail";
import { gainDeployedCompanionshipExp } from "#src/services/reward/gainDeployedCompanionshipExp";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";

// The items of one held mail into the bag and the wallet, its Companionship EXP given to the deployed team, its
// Adventure EXP counted for the rank, and that delivery of it marked claimed and read. Undefined when that delivery
// Has nothing to claim, is no longer held or the bag cannot take all its items.
export const claimMail = (
  state: MailboxState,
  held: MailSave,
  mailRow: Mail,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
  party: Party,
  friendshipLevels: FriendshipLevels,
): MailboxState | undefined => {
  const heldMail = state.mails.find((mail) => checkIsSameHeldMail(mail, held));
  if (!heldMail || !checkIsClaimable(heldMail, mailRow)) return undefined;
  const items = mailRow.items.map(({ itemId, quantity }) => ({ count: quantity, id: itemId }));
  const granted = grantRewardItems(state.wallet, state.inventory, items, names, materialDataMap, itemRooms);
  if (granted.overflow.length > 0) return undefined;
  return {
    characters: gainDeployedCompanionshipExp(state.characters, items, party, friendshipLevels),
    gainedAdventureExp: state.gainedAdventureExp + granted.adventureExp,
    inventory: granted.inventory,
    mails: state.mails.map((mail) =>
      checkIsSameHeldMail(mail, held) ? { ...mail, isClaimed: true, isRead: true } : mail,
    ),
    wallet: granted.wallet,
  };
};
