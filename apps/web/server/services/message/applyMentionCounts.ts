import type { RoomMessage, UserToRoomInMessage } from "@esposter/db-schema";

import { useRoomObject } from "#server/composables/realtime/useRoomObject";
import { notifyMentionCounts } from "#server/services/message/notifyMentionCounts";
import { getResultAsync, noop } from "@esposter/shared";

// Applies a write that moves mention counts. A webhook's message has no author, so it is never counted and moves none.
// A failure never loses the write that landed: the room is asked for a recount, which repairs the counts the failed
// Write left behind
export const applyMentionCounts = async (
  roomId: string,
  userId: RoomMessage["userId"],
  mutate: () => Promise<UserToRoomInMessage[]>,
): Promise<void> => {
  if (!userId) return;

  const rows = await getResultAsync(mutate).match(
    (writtenRows) => writtenRows,
    async (error) => {
      console.error(error);
      await getResultAsync(() => useRoomObject(roomId).requestDerivedCountReconcile()).match(noop, console.error);
      return [];
    },
  );
  await notifyMentionCounts(rows);
};
