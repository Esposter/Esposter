import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";

// The predictions one pending write holds, keyed by the write's own token, so settling the write drops exactly them
export interface PendingPredictions {
  predictions: DerivedFieldPrediction[];
  token: object;
}
