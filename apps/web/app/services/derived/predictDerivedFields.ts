import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { ReadHeldDerived } from "#src/models/derived/ReadHeldDerived";
import type { RecordedWrite } from "#src/models/shared/overlay/RecordedWrite";

import { POST_DERIVED_TABLE } from "#src/services/derived/constants";
import { getDeclaredValues } from "#src/services/derived/getDeclaredValues";
import { getDifferences } from "#src/services/derived/getDifferences";
import { getPredictedAggregates } from "#src/services/derived/getPredictedAggregates";
import { getRemovedSubtree } from "#src/services/derived/getRemovedSubtree";
import { getStartValues } from "#src/services/derived/getStartValues";
import { postsInPost, readDerivedDeclarations } from "@esposter/db-schema";

// The predictions the writes give: each row a write creates starts its own aggregates at zero, and each target a
// Contributing row names moves by the difference the write makes to that row. The predictions a write states for its
// Own row are kept as they are, and a removal predicts only what its held subtree lets it
export const predictDerivedFields = (
  writes: RecordedWrite[],
  declaredPredictions: DerivedFieldPrediction[],
  readHeld: ReadHeldDerived,
): DerivedFieldPrediction[] => {
  const aggregates = getPredictedAggregates(POST_DERIVED_TABLE, readDerivedDeclarations(postsInPost));
  const predictions = [...declaredPredictions];
  for (const write of writes) {
    const [id] = write.key;
    if (typeof id !== "string") continue;

    const after = { ...write.after, ...getDeclaredValues(declaredPredictions, write.table, id) };
    if (!write.before) predictions.push(...getStartValues(aggregates, write.table, id));
    for (const aggregate of aggregates) {
      if (aggregate.contributor !== write.table) continue;

      const subtree = getRemovedSubtree(write, id, aggregate, readHeld);
      if (subtree !== undefined) predictions.push(...getDifferences(write, after, aggregate, subtree));
    }
  }
  return predictions;
};
