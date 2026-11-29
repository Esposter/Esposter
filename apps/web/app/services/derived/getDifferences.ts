import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { PredictedAggregate } from "#src/models/derived/PredictedAggregate";
import type { RecordedWrite } from "#src/models/shared/overlay/RecordedWrite";

import { getContribution } from "#src/services/derived/getContribution";
import { getTargets } from "#src/services/derived/getTargets";

// The difference a write makes to each target of one aggregate: the contribution the row makes after it, less the
// Contribution the held row made before, and the subtree a removal takes with it
export const getDifferences = (
  write: RecordedWrite,
  after: object,
  aggregate: PredictedAggregate,
  subtree: number,
): DerivedFieldPrediction[] => {
  const differences = new Map<string, number>();
  const addDifference = (targets: string[], by: number) => {
    for (const target of targets) differences.set(target, (differences.get(target) ?? 0) + by);
  };
  if (write.before)
    addDifference(getTargets(write.before, aggregate.relation), -(getContribution(write.before, aggregate) + subtree));
  addDifference(getTargets(after, aggregate.relation), getContribution(after, aggregate));

  return [...differences].flatMap(([id, by]) =>
    by === 0 ? [] : [{ change: { by }, field: aggregate.name, id, table: aggregate.table }],
  );
};
