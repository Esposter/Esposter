import type { Database, RoomMessage, UserToRoomInMessage } from "@esposter/db-schema";

import { applyAssignedValue } from "#src/services/derived/applyAssignedValue";
import { getMentionTargetWhere } from "#src/services/message/mention/getMentionTargetWhere";
import { inJsonArray } from "#src/services/shared/inJsonArray";
import { getLiveRowWhere, MessageType, usersToRoomsInMessage } from "@esposter/db-schema";
import { and, eq } from "drizzle-orm";

// Recounts each member's mention count from the room's live messages, to the count the write path holds once every
// Mention write has landed. A message counts for each member it reaches who was in the room when it was written and has
// Not read the room since: the guards decrementMentionCounts takes a count back by. The members whose counts differ are
// Set to their recount, one statement per distinct count, and the rows written are returned so each member is sent its
// Row at the version the write raised it to
export const recountMentionCounts = async (
  db: Database,
  {
    messages,
    roomId,
  }: { messages: Pick<RoomMessage, "createdAt" | "editedAt" | "message" | "type" | "userId">[]; roomId: string },
): Promise<UserToRoomInMessage[]> => {
  const members = await db
    .select()
    .from(usersToRoomsInMessage)
    .where(and(eq(usersToRoomsInMessage.roomId, roomId), getLiveRowWhere(usersToRoomsInMessage)));
  const reachedByMessage = await Promise.all(
    messages
      .filter(({ type }) => type === MessageType.Message)
      .map(async (message) => {
        const mentionTargetWhere = await getMentionTargetWhere(db, {
          message: message.message,
          roomId,
          userId: message.userId,
        });
        if (!mentionTargetWhere) return [];

        const writtenAt = message.editedAt ?? message.createdAt;
        const reached = await db.select().from(usersToRoomsInMessage).where(mentionTargetWhere);
        return reached
          .filter(
            ({ createdAt, lastReadAt }) => createdAt <= writtenAt && (lastReadAt === null || lastReadAt < writtenAt),
          )
          .map(({ userId }) => userId);
      }),
  );
  const counts = new Map(members.map(({ userId }) => [userId, 0]));
  for (const userId of reachedByMessage.flat()) counts.set(userId, (counts.get(userId) ?? 0) + 1);

  const countUserIdsMap = new Map<number, string[]>();
  for (const { mentionCount, userId } of members) {
    const count = counts.get(userId) ?? 0;
    if (count !== mentionCount) countUserIdsMap.set(count, [...(countUserIdsMap.get(count) ?? []), userId]);
  }
  const writtenRows = await Promise.all(
    Array.from(countUserIdsMap, ([count, userIds]) =>
      db
        .update(usersToRoomsInMessage)
        .set(applyAssignedValue(usersToRoomsInMessage.mentionCount, count))
        .where(and(eq(usersToRoomsInMessage.roomId, roomId), inJsonArray(usersToRoomsInMessage.userId, userIds)))
        .returning(),
    ),
  );
  return writtenRows.flat();
};
