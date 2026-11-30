import type { DerivedKind } from "#src/models/derived/DerivedKind";

// A counter's step rides in its write's own batch and overlay entry, so its kind decides its inputs and prediction.
// It reads no columns, and only the server's answer sets its value
export interface CounterDerivedDeclaration {
  kind: typeof DerivedKind.Counter;
}
