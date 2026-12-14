// The kinds of a missing reference input, named as the run prints them
export const MissingReferenceInputKind = {
  Plate: "plate",
  ReferenceImage: "reference image",
  WitnessLayout: "witness layout",
} as const;
export type MissingReferenceInputKind = (typeof MissingReferenceInputKind)[keyof typeof MissingReferenceInputKind];
