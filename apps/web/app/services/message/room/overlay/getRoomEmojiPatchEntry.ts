import type { Entry } from "#src/models/shared/overlay/Entry";
import type { RoomEmojiInMessage } from "@esposter/db-schema";

import { roomEmojiTable } from "#src/services/message/room/overlay/constants";
import { getHeldRowEntry } from "#src/services/shared/overlay/getHeldRowEntry";

// An entry that sets the named fields of an emoji the overlay holds.
export const getRoomEmojiPatchEntry = (id: RoomEmojiInMessage["id"], patch: Partial<RoomEmojiInMessage>): Entry =>
  getHeldRowEntry(roomEmojiTable, [id], (roomEmoji) => ({ ...roomEmoji, ...patch }));
