import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";

// The predictions one pending write holds, keyed by the write's own token, so settling the write drops exactly them
export interface PendingPredictions {
  predictions: DerivedPrediction[];
  token: object;
}
