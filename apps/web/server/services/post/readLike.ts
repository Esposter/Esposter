import type { Context } from "#server/trpc/context";
import type { LikeInPost, PostInPost, UserInAuth } from "@esposter/db-schema";

import { getLiveLikeWhere } from "#server/services/post/getLiveLikeWhere";
import { likesInPost } from "@esposter/db-schema";

// The live vote of a member on a post. A removed vote is a tombstone, so it is no vote to update or remove
export const readLike = async (
  db: Context["db"],
  postId: PostInPost["id"],
  userId: UserInAuth["id"],
): Promise<LikeInPost | undefined> =>
  (await db.select().from(likesInPost).where(getLiveLikeWhere(postId, userId)).limit(1))[0];
