import type { PostInPost } from "@esposter/db-schema";

// The posts above a reply, the parent's own chain with the parent on the end. The server's write names it for the
// Reply's ancestors, and the client's predicted chain is this same value, so the two cannot disagree
export const getParentChain = (parent: Pick<PostInPost, "ancestorIds" | "id">): string[] => [
  ...parent.ancestorIds,
  parent.id,
];
