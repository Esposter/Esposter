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
    readMessages,
    roomId,
  }: {
    readMessages: (since: Date) => Pick<RoomMessage, "createdAt" | "editedAt" | "message" | "type" | "userId">[];
    roomId: string;
  },
): Promise<UserToRoomInMessage[]> => {
  const members = await db
    .select()
    .from(usersToRoomsInMessage)
    .where(and(eq(usersToRoomsInMessage.roomId, roomId), getLiveRowWhere(usersToRoomsInMessage)));
  if (members.length === 0) return [];
  // A member counts a message only from the later of their join and their last read, so a message written before the
  // Earliest of those points for any member counts for no one, and is not read
  const since = members
    .map(({ createdAt, lastReadAt }) => (lastReadAt !== null && lastReadAt > createdAt ? lastReadAt : createdAt))
    .reduce((oldest, countableFrom) => (countableFrom < oldest ? countableFrom : oldest));
  const messages = readMessages(since);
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
  const userIdCountMap = new Map(members.map(({ userId }) => [userId, 0]));
  for (const userId of reachedByMessage.flat()) userIdCountMap.set(userId, (userIdCountMap.get(userId) ?? 0) + 1);

  const countUserIdsMap = new Map<number, string[]>();
  for (const { mentionCount, userId } of members) {
    const count = userIdCountMap.get(userId) ?? 0;
    if (count !== mentionCount) countUserIdsMap.set(count, [...(countUserIdsMap.get(count) ?? []), userId]);
  }
  const writtenRows = await Promise.all(
    Array.from(countUserIdsMap, ([count, userIds]) =>
      db
        .update(usersToRoomsInMessage)
        .set(applyAssignedValue(usersToRoomsInMessage.mentionCount, count))
        .where(
          and(
            eq(usersToRoomsInMessage.roomId, roomId),
            inJsonArray(usersToRoomsInMessage.userId, userIds),
            getLiveRowWhere(usersToRoomsInMessage),
          ),
        )
        .returning(),
    ),
  );
  return writtenRows.flat();
};
