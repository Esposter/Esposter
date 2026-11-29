import { getLiveRowWhere, postsInPost } from "@esposter/db-schema";
import { and, eq, or, sql } from "drizzle-orm";

// The live post and every live reply beneath it. Every reply beneath a post shares the post's thread, its first
// Ancestor, so the thread's index bounds the rows the ancestor check runs over, and the post itself is named by its id
export const getPostSubtreeWhere = (postId: string, threadRootId: string) =>
  and(
    getLiveRowWhere(postsInPost),
    or(
      eq(postsInPost.id, postId),
      and(
        sql`json_extract(${postsInPost.ancestorIds}, '$[0]') = ${threadRootId}`,
        sql`exists (select 1 from json_each(${postsInPost.ancestorIds}) where json_each.value = ${postId})`,
      ),
    ),
  );
