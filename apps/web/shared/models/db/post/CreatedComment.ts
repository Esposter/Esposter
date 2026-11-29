import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";
import type { PostInPost, PostInPostWithRelations } from "@esposter/db-schema";

// The new comment and the posts whose counters moved with it. The row the reply was written under carries its own
// Ancestors, so the write inherits that list, moves the counters on it in one statement, and hands it back
export interface CreatedComment {
  ancestorIds: PostInPost["id"][];
  comment: PostInPostWithRelations;
  postCounts: PostCountsRow[];
}
