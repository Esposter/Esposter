import type { DerivedKind } from "#src/models/derived/DerivedKind";

// An assigned value is the one its write determines, and it rides in that write's own entry. It reads no columns,
// And only the server's answer sets it, so its kind alone decides its inputs and prediction
export interface AssignedDerivedDeclaration {
  kind: typeof DerivedKind.Assigned;
}
