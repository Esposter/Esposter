import type { PostInPost } from "@esposter/db-schema";

// The counts a write's answer holds for one post, at the version the write's batch left the post's row at
export type PostCountsRow = Pick<PostInPost, "commentCount" | "id" | "likeCount" | "version">;
