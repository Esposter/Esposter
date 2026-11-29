import type { DerivedKind } from "#src/models/derived/DerivedKind";
import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";

// Every other kind reads columns of its own row, or is written by its write, so its inputs are named on the row
export interface RowDerivedDeclaration {
  inputs: string[];
  kind: Exclude<DerivedKind, typeof DerivedKind.Aggregate>;
  prediction: DerivedPrediction;
}
