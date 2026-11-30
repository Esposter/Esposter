// What a duel did with one action: done, or the rule's reason for refusing it, which leaves the duel as it was.
// Unpayable is dice that do not cover the cost, and EnergyShort a character whose energy does not
export const GcgActionResult = {
  Done: "Done",
  EnergyShort: "EnergyShort",
  Frozen: "Frozen",
  ReplacementPending: "ReplacementPending",
  Unavailable: "Unavailable",
  Unpayable: "Unpayable",
  WrongPhase: "WrongPhase",
  WrongSide: "WrongSide",
} as const;
export type GcgActionResult = (typeof GcgActionResult)[keyof typeof GcgActionResult];
