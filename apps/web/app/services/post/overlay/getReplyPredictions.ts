import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";
import type { PostInPost } from "@esposter/db-schema";

import { POST_DERIVED_TABLE } from "#src/services/derived/constants";
import { getParentChain } from "#src/services/post/overlay/getParentChain";

// The values a reply inherits from its parent: its depth is the parent's plus one, and its chain is the parent's chain
// With the parent on the end. The reply's write states them, since the reply is not held until its answer names it
export const getReplyPredictions = (
  replyId: PostInPost["id"],
  parent: Pick<PostDerivedFields, "ancestorIds" | "depth"> & Pick<PostInPost, "id">,
): DerivedFieldPrediction[] => [
  { change: { value: parent.depth + 1 }, field: "depth", id: replyId, table: POST_DERIVED_TABLE },
  { change: { value: getParentChain(parent) }, field: "ancestorIds", id: replyId, table: POST_DERIVED_TABLE },
];
