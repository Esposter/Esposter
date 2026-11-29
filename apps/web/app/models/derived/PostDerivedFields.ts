import type { PostInPost } from "@esposter/db-schema";

// The server-derived fields of a post, which the derived store holds by post id at the version of the post's row
export type PostDerivedFields = Pick<PostInPost, "ancestorIds" | "commentCount" | "depth" | "likeCount" | "ranking">;
