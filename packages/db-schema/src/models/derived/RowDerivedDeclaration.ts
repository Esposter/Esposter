import type { AssignedDerivedDeclaration } from "#src/models/derived/AssignedDerivedDeclaration";
import type { CounterDerivedDeclaration } from "#src/models/derived/CounterDerivedDeclaration";
import type { FunctionDerivedDeclaration } from "#src/models/derived/FunctionDerivedDeclaration";
import type { InheritedDerivedDeclaration } from "#src/models/derived/InheritedDerivedDeclaration";

// The kinds that are not an aggregate. A function and an inherited value name their inputs and prediction on the row.
// A counter and an assigned value are decided by their kind alone
export type RowDerivedDeclaration =
  | AssignedDerivedDeclaration
  | CounterDerivedDeclaration
  | FunctionDerivedDeclaration
  | InheritedDerivedDeclaration;
