import type { Context } from "#server/trpc/context";

import { rejectMessageCreation } from "#server/services/message/moderation/rejectMessageCreation";
import { getMessageCreationDecision } from "@esposter/db";

// The tRPC face of the shared message-creation rules — the decision itself lives in `@esposter/db` so the
// Room object that delivers scheduled messages cannot drift from what the composer enforces.
export const assertCanCreateMessage = async (
  db: Context["db"],
  userId: string,
  roomId: string,
  message?: string,
): Promise<void> => {
  const messageCreationDecision = await getMessageCreationDecision(db, userId, roomId, message);
  return rejectMessageCreation(db, userId, roomId, messageCreationDecision.rejection);
};
