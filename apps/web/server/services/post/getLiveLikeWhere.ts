import type { LikeInPost } from "@esposter/db-schema";

import { getLiveRowWhere, likesInPost } from "@esposter/db-schema";
import { and, eq } from "drizzle-orm";

// The live vote of a member on a post, whatever its value. A read, a removal or a re-vote all filter on it
export const getLiveLikeWhere = (postId: LikeInPost["postId"], userId: LikeInPost["userId"]) =>
  and(eq(likesInPost.userId, userId), eq(likesInPost.postId, postId), getLiveRowWhere(likesInPost));
