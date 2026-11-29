import type { UserToRoomInMessage } from "@esposter/db-schema";

import { useRoomObject } from "#server/composables/realtime/useRoomObject";
import { notifyMentionCounts } from "#server/services/message/notifyMentionCounts";
import { getResultAsync, noop } from "@esposter/shared";

// Applies a write that moves mention counts. A failure never loses the write that landed: the room is asked for a
// Recount, which repairs the counts the failed write left behind
export const applyMentionCounts = async (
  roomId: string,
  mutate: () => Promise<UserToRoomInMessage[]>,
): Promise<void> => {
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
