import type { DerivedKind } from "#src/models/derived/DerivedKind";
import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";

// Copied from the source row named by its input when the row is created, and never changed after
export interface InheritedDerivedDeclaration {
  inputs: string[];
  kind: typeof DerivedKind.Inherited;
  prediction: DerivedPrediction;
}
