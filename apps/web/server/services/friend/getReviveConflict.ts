import type { friendRequestsInSocial, friendsInSocial } from "@esposter/db-schema";

import { excluded } from "#server/services/db/excluded";
import { isNotNull } from "drizzle-orm";

// A friendship or request that a removal left as a tombstone is revived by its conflict: the removal is cleared.
// The row takes the direction of the incoming one, so it runs from the new sender to the new receiver.
export const getReviveConflict = (table: typeof friendRequestsInSocial | typeof friendsInSocial) => ({
  set: { deletedAt: null, receiverId: excluded(table.receiverId), senderId: excluded(table.senderId) },
  setWhere: isNotNull(table.deletedAt),
  target: table.id,
});
