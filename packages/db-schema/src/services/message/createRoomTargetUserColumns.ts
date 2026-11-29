import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { roomsInMessage } from "#src/schema/message/roomsInMessage";
import { text } from "drizzle-orm/sqlite-core";

// The room a moderation row is about, and the member it is taken against
// A log or note goes with its room. A member's account going keeps the record, with its target cleared, as a
// Moderator's account going clears the moderator
export const createRoomTargetUserColumns = () => ({
  roomId: text()
    .notNull()
    .references(() => roomsInMessage.id, { onDelete: "cascade" }),
  targetUserId: text().references(() => usersInAuth.id, { onDelete: "set null" }),
});
