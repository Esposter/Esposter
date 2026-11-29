import type { Context } from "#server/trpc/context";

import { inJsonArray } from "@esposter/db";
import { postsInPost } from "@esposter/db-schema";

// The counts the server keeps on the given posts. A write ends its batch with this read, so the counts it answers
// Hold the ones its triggers left, at the version of their posts' rows
export const selectPostCounts = (db: Context["db"], postIds: string[]) =>
  db
    .select({
      commentCount: postsInPost.commentCount,
      id: postsInPost.id,
      likeCount: postsInPost.likeCount,
      version: postsInPost.version,
    })
    .from(postsInPost)
    .where(inJsonArray(postsInPost.id, postIds));
