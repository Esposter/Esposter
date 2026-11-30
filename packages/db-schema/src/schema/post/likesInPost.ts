import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { postSchema } from "#src/schema/post/postSchema";
import { postsInPost } from "#src/schema/post/postsInPost";
import { createIndex } from "#src/services/shared/createIndex";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { sql } from "drizzle-orm";
import { check, integer, primaryKey, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { z } from "zod";

export const likesInPost = sqliteTable(
  "likes",
  {
    postId: text()
      .notNull()
      .references(() => postsInPost.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
    value: integer().notNull(),
  },
  {
    extraConfig: ({ deletedAt, postId, userId, value }) => [
      primaryKey({ columns: [userId, postId] }),
      check("likes_value_check", sql`${value} = 1 OR ${value} = -1`),
      // The primary key leads with userId, so a post's deletion cascading into its likes has no index without this one
      createIndex("likes", [postId]),
      createTombstoneIndex("likes", deletedAt),
    ],
    schema: postSchema,
    scope: { columns: ["postId", "userId"] },
  },
);

export type LikeInPost = typeof likesInPost.$inferSelect;

export const selectLikeInPostSchema = createSelectSchema(likesInPost, {
  postId: () => z.uuidv7(),
  value: z.literal([1, -1]),
});
