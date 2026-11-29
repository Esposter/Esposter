import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";
import type { LikeInPost } from "@esposter/db-schema";

// The answer of a vote write: the like as it stands, and the counts of its post as the write's batch left them
export interface LikeWriteAnswer {
  like: LikeInPost;
  postCounts: PostCountsRow[];
}
