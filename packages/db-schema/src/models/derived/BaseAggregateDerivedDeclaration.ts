import type { DerivedKind } from "#src/models/derived/DerivedKind";
import type { DerivedPrediction } from "#src/models/derived/DerivedPrediction";

// The contributing rows are named by their table's database name, as a scope names its columns, so a declaration in one
// Module names a table another module declares with no import between them. The set check resolves each name
export interface BaseAggregateDerivedDeclaration {
  contributor: string;
  kind: typeof DerivedKind.Aggregate;
  prediction: DerivedPrediction;
}
