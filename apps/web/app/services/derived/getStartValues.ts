import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { PredictedAggregate } from "#src/models/derived/PredictedAggregate";

// A row a write creates starts its own aggregates at zero, since it has no contributors yet
export const getStartValues = (aggregates: PredictedAggregate[], table: string, id: string): DerivedFieldPrediction[] =>
  aggregates.flatMap((aggregate) =>
    aggregate.table === table ? [{ change: { value: 0 }, field: aggregate.name, id, table: aggregate.table }] : [],
  );
