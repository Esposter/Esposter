import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { ReadHeldDerived } from "#src/models/derived/ReadHeldDerived";
import type { ViewRow } from "#src/models/shared/overlay/ViewRow";
import type { PostInPost } from "@esposter/db-schema";

import { POST_DERIVED_TABLE } from "#src/services/derived/constants";
import { predictDerivedFields } from "#src/services/derived/predictDerivedFields";

// A comment's removal as the predictor reads it: the comment is taken by its tombstone and the replies beneath it with
// It, so the posts above it move by the comment's own count less its subtree
export const predictRemoval = (comment: ViewRow<PostInPost>, readHeld: ReadHeldDerived): DerivedFieldPrediction[] =>
  predictDerivedFields(
    [{ after: { ...comment, deletedAt: new Date() }, before: comment, key: [comment.id], table: POST_DERIVED_TABLE }],
    [],
    readHeld,
  );
