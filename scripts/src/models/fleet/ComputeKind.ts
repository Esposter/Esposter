import type { OrderedValueSet } from "@esposter/shared";

// What a compute page's area is, read off its row in the compute README's Phases table: a screen, a region, a scene, a
// Set of interface pieces without a screen, or a dataset. In the order the report lists them, and a bad kind's error
// Names them
export const ComputeKind = {
  Screen: "Screen",
  Region: "Region",
  Scene: "Scene",
  Pieces: "Pieces",
  Dataset: "Dataset",
} as const satisfies OrderedValueSet;
export type ComputeKind = (typeof ComputeKind)[keyof typeof ComputeKind];
export const ComputeKinds: readonly ComputeKind[] = Object.values(ComputeKind);
