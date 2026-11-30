import { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";

// The damage each reaction adds to the instance it triggers on
export const GcgReactionKindBonusMap: Record<GcgReactionKind, number> = {
  [GcgReactionKind.Bloom]: 1,
  [GcgReactionKind.Burning]: 1,
  [GcgReactionKind.Crystallize]: 1,
  [GcgReactionKind.ElectroCharged]: 1,
  [GcgReactionKind.Frozen]: 1,
  [GcgReactionKind.Melt]: 2,
  [GcgReactionKind.Overloaded]: 2,
  [GcgReactionKind.Quicken]: 1,
  [GcgReactionKind.Superconduct]: 1,
  [GcgReactionKind.Swirl]: 0,
  [GcgReactionKind.Vaporize]: 2,
};
