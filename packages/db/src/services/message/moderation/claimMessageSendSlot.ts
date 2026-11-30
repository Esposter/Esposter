/* oxlint-disable no-await-in-loop -- Retry: a claim lost to a racing send decides again on the clock that won, so
   each attempt waits on the one before it */
import type { MessageCreationRejection } from "#src/models/message/moderation/MessageCreationRejection";
import type { Database } from "@esposter/db-schema";

import { getMessageCreationDecision } from "#src/services/message/moderation/getMessageCreationDecision";
import { getLiveRowWhere, usersToRoomsInMessage } from "@esposter/db-schema";
import { and, eq, isNull } from "drizzle-orm";

// Every send takes this before its message is written. The gate decides on the sender's slowmode clock and returns that
// Clock with its decision, so the claim writes `lastMessageAt = now` guarded on the value the gate decided on. A claim
// Lost to a racing send decides again on the clock that won, so slowmode refuses it when the room has slowmode and a
// Room without it takes the send. Each loss means another send landed, so the loop decides again. The live send and the
// Scheduled send both claim here
export const claimMessageSendSlot = async (
  db: Database,
  userId: string,
  roomId: string,
  message: string | undefined,
  now: Date,
): Promise<MessageCreationRejection | undefined> => {
  for (;;) {
    const decision = await getMessageCreationDecision(db, userId, roomId, message);
    if (decision.rejection) return decision.rejection;
    const { lastMessageAt } = decision;

    const claimed = await db
      .update(usersToRoomsInMessage)
      .set({ lastMessageAt: now })
      .where(
        and(
          eq(usersToRoomsInMessage.roomId, roomId),
          eq(usersToRoomsInMessage.userId, userId),
          getLiveRowWhere(usersToRoomsInMessage),
          lastMessageAt
            ? eq(usersToRoomsInMessage.lastMessageAt, lastMessageAt)
            : isNull(usersToRoomsInMessage.lastMessageAt),
        ),
      )
      .returning({ userId: usersToRoomsInMessage.userId });
    if (claimed.length > 0) return undefined;
  }
};
