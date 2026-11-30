import { socialSchema } from "#src/schema/social/socialSchema";
import { createDistinctCheckSql } from "#src/services/shared/createDistinctCheckSql";
import { createIndex } from "#src/services/shared/createIndex";
import { createSenderReceiverColumns } from "#src/services/social/createSenderReceiverColumns";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { check, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";

export const friendRequestsInSocial = sqliteTable(
  "friendRequests",
  {
    // Natural key — getFriendshipId(senderId, receiverId).
    // Conflicts on insert act as idempotency: if A already sent to B, a second send is a no-op.
    id: text().primaryKey(),
    ...createSenderReceiverColumns(),
  },
  {
    extraConfig: ({ deletedAt, receiverId, senderId }) => [
      check("friendRequests_senderId_receiverId_check", createDistinctCheckSql(senderId, receiverId)),
      createIndex("friendRequests", [receiverId]),
      createIndex("friendRequests", [senderId]),
      createTombstoneIndex("friendRequests", deletedAt),
    ],
    schema: socialSchema,
    scope: { columns: ["senderId", "receiverId"] },
  },
);

export type FriendRequestInSocial = typeof friendRequestsInSocial.$inferSelect;

export const selectFriendRequestInSocialSchema = createSelectSchema(friendRequestsInSocial);
