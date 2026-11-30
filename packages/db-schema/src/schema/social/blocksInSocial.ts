import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { socialSchema } from "#src/schema/social/socialSchema";
import { createDistinctCheckSql } from "#src/services/shared/createDistinctCheckSql";
import { createIndex } from "#src/services/shared/createIndex";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { check, primaryKey, text } from "drizzle-orm/sqlite-core";

export const blocksInSocial = sqliteTable(
  "blocks",
  {
    blockedId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
    blockerId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ blockedId, blockerId, deletedAt }) => [
      primaryKey({ columns: [blockerId, blockedId] }),
      check("blocks_blockerId_blockedId_check", createDistinctCheckSql(blockerId, blockedId)),
      createIndex("blocks", [blockedId]),
      createTombstoneIndex("blocks", deletedAt),
    ],
    schema: socialSchema,
    scope: { columns: ["blockerId", "blockedId"] },
  },
);

export type BlockInSocial = typeof blocksInSocial.$inferSelect;
