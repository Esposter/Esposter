import type { DerivedFieldPrediction } from "#src/models/derived/DerivedFieldPrediction";
import type { PostDerivedFields } from "#src/models/derived/PostDerivedFields";

// A held value with one prediction applied: a value sets its field, and a difference moves a number already held. A
// Difference with nothing held to move is dropped, so it stays nothing
export const applyPrediction = (
  values: Partial<PostDerivedFields> | undefined,
  { change, field }: DerivedFieldPrediction,
): Partial<PostDerivedFields> | undefined => {
  if ("value" in change) return { ...values, [field]: change.value };

  const held = values?.[field];
  return values && typeof held === "number" ? { ...values, [field]: held + change.by } : values;
};
