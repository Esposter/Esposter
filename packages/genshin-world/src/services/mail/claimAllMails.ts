import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";
import type { Party } from "#src/models/party/Party";

import { claimMail } from "#src/services/mail/claimMail";

// Every held mail claimed in the order the mailbox holds them, each taking its items only when the bag and the wallet
// Take them whole, so a mail the bag cannot fit stays unclaimed and the rest still claim
export const claimAllMails = (
  state: MailboxState,
  mailRows: ReadonlyMap<number, Mail>,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
  party: Party,
  friendshipLevels: FriendshipLevels,
): MailboxState =>
  state.mails.reduce<MailboxState>((current, held) => {
    const mailRow = mailRows.get(held.id);
    if (mailRow === undefined) return current;
    return claimMail(current, held, mailRow, names, materialDataMap, itemRooms, party, friendshipLevels) ?? current;
  }, state);
