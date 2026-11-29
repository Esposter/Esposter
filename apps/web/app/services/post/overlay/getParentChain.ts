import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";
import type { PostInPost } from "@esposter/db-schema";

// The posts above a reply, the parent's own chain with the parent on the end. The reply's predicted chain and the chain
// Its write names for its ancestors are this one value, so the two cannot disagree with the server's
export const getParentChain = (parent: Pick<PostDerivedFields, "ancestorIds"> & Pick<PostInPost, "id">): string[] => [
  ...parent.ancestorIds,
  parent.id,
];
