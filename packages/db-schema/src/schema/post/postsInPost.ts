import type { DerivedRow } from "#src/models/derived/DerivedRow";
import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";

import { AggregateReduction } from "#src/models/derived/AggregateReduction";
import { DerivedKind } from "#src/models/derived/DerivedKind";
import { DerivedPrediction } from "#src/models/derived/DerivedPrediction";
import { DerivedRelation } from "#src/models/derived/DerivedRelation";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { postSchema } from "#src/schema/post/postSchema";
import { derived } from "#src/services/derived/derived";
import { POST_DESCRIPTION_MAX_LENGTH, POST_TITLE_MAX_LENGTH } from "#src/services/post/constants";
import { createPostDescriptionSchema } from "#src/services/post/createPostDescriptionSchema";
import { createIndex } from "#src/services/shared/createIndex";
import { createMaxLengthCheckSql } from "#src/services/shared/createMaxLengthCheckSql";
import { createMinimumCheckSql } from "#src/services/shared/createMinimumCheckSql";
import { createNameSchema } from "#src/services/shared/createNameSchema";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import {
  createUniquePrimitiveArraySchema,
  POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS,
  POST_RANKING_EPOCH_MS,
} from "@esposter/shared";
import { sql } from "drizzle-orm";
import { check, integer, real, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// The ranking the server stores, written in SQL over the row's own count and creation time. It is the expression
// `getPostRanking` computes, and the parity test holds the two to each other on a grid. SQLite's one-argument `log` is
// The base-10 logarithm, which D1 accepts where `log10` it refuses
const RANKING_SQL = sql.raw(
  `sign("likeCount") * log(max(abs("likeCount"), 1)) + max(0, "createdAt" - ${POST_RANKING_EPOCH_MS}) / ${POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS}.0`,
);

export const postsInPost = sqliteTable(
  "posts",
  {
    // Every post above this one, root first. Both writes a reply forces are questions about that chain — which
    // Counters move, and how many rows a delete takes with it — and holding it on the row answers both with an
    // Ordinary predicate rather than a walk down a level at a time. Held as a JSON array, as SQLite has no array type
    ancestorIds: derived(
      { inputs: ["parentId"], kind: DerivedKind.Inherited, prediction: DerivedPrediction.Predicted },
      text({ mode: "json" }).$type<string[]>().notNull().default([]),
    ),
    commentCount: derived(
      {
        contributor: "post_posts",
        kind: DerivedKind.Aggregate,
        prediction: DerivedPrediction.Predicted,
        reduction: AggregateReduction.Count,
        relation: { column: "ancestorIds", kind: DerivedRelation.Ancestors },
      },
      integer().notNull().default(0),
    ),
    depth: derived(
      { inputs: ["parentId"], kind: DerivedKind.Inherited, prediction: DerivedPrediction.Predicted },
      integer().notNull().default(0),
    ),
    description: text().notNull().default(""),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    likeCount: derived(
      {
        contributor: "post_likes",
        kind: DerivedKind.Aggregate,
        prediction: DerivedPrediction.Predicted,
        reduction: AggregateReduction.Sum,
        relation: { column: "postId", kind: DerivedRelation.Foreign },
        value: "value",
      },
      integer().notNull().default(0),
    ),
    parentId: text().references((): AnySQLiteColumn => postsInPost.id, { onDelete: "cascade" }),
    ranking: derived(
      { inputs: ["createdAt", "likeCount"], kind: DerivedKind.Function, prediction: DerivedPrediction.AnswerOnly },
      real().notNull().generatedAlwaysAs(RANKING_SQL, { mode: "stored" }),
    ),
    title: text().notNull().default(""),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({
      ancestorIds,
      commentCount,
      deletedAt,
      description,
      id,
      likeCount,
      parentId,
      ranking,
      title,
      userId,
    }) => [
      // No min(1): a post may be a comment, which has no title
      check("posts_title_length_check", createMaxLengthCheckSql(title, POST_TITLE_MAX_LENGTH)),
      check("posts_description_length_check", createMaxLengthCheckSql(description, POST_DESCRIPTION_MAX_LENGTH)),
      // A count is the number of replies the server has counted, which no write takes below zero
      check("posts_commentCount_check", createMinimumCheckSql(commentCount, 0)),
      // A foreign key gets no index of its own in SQLite, and every read of a thread asks this one question:
      // One parent's children, best first. The feed asks it too — a root post is the parent that is null. Each sort
      // That readPosts offers leads with its own key under the parent, so a page is a range scan in that order
      createIndex("posts", [parentId, sql`${ranking} DESC`, sql`${id} DESC`]),
      createIndex("posts", [parentId, sql`${id} DESC`]),
      createIndex("posts", [parentId, sql`${likeCount} DESC`, sql`${id} DESC`]),
      // The same orders for one author's posts, which readPosts filters by, and the index a user's deletion cascades
      // Through: a foreign key gets no index of its own in SQLite
      createIndex("posts", [userId, sql`${ranking} DESC`, sql`${id} DESC`]),
      createIndex("posts", [userId, sql`${id} DESC`]),
      createIndex("posts", [userId, sql`${likeCount} DESC`, sql`${id} DESC`]),
      // The thread a post is in is its first ancestor, which every post beneath it shares. Deleting a post reads that
      // Thread's rows rather than every post, so the index is on the expression the subtree reads, not on a column
      createIndex("posts", [sql`json_extract(${ancestorIds}, '$[0]')`]),
      // A removal leaves its subtree as tombstones, which the nightly purge reads through this index
      createTombstoneIndex("posts", deletedAt),
    ],
    schema: postSchema,
    scope: { columns: ["id", "userId", "parentId"] },
  },
);

export type PostInPost = DerivedRow<typeof postsInPost.$inferSelect>;

export const selectPostInPostSchema = createSelectSchema(postsInPost, {
  ancestorIds: () => createUniquePrimitiveArraySchema(z.uuidv7()),
  description: (schema) => createPostDescriptionSchema(schema, 0),
  id: () => z.uuidv7(),
  parentId: () => z.uuidv7(),
  title: (schema) => createNameSchema(POST_TITLE_MAX_LENGTH, schema),
});
export const selectCommentInPostSchema = createSelectSchema(postsInPost, {
  ancestorIds: () => createUniquePrimitiveArraySchema(z.uuidv7()),
  description: (schema) => createPostDescriptionSchema(schema, 1),
  id: () => z.uuidv7(),
  parentId: () => z.uuidv7(),
});
