import type { PredictedAggregate } from "#src/models/derived/PredictedAggregate";

import { checkIsTombstone } from "#src/services/derived/checkIsTombstone";
import { AggregateReduction } from "@esposter/db-schema";

// What a live row contributes to an aggregate: one to a count, its value to a sum, and nothing once it is removed
export const getContribution = (row: object, aggregate: PredictedAggregate): number => {
  if (checkIsTombstone(row)) return 0;
  if (aggregate.reduction === AggregateReduction.Count) return 1;

  const value: unknown = Reflect.get(row, aggregate.value);
  return typeof value === "number" ? value : 0;
};
