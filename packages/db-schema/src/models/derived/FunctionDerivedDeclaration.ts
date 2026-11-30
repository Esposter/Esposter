import type { DerivedKind } from "#src/models/derived/DerivedKind";
import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";

// A pure function of columns on the same row, which names those columns as its inputs
export interface FunctionDerivedDeclaration {
  inputs: string[];
  kind: typeof DerivedKind.Function;
  prediction: DerivedPrediction;
}
