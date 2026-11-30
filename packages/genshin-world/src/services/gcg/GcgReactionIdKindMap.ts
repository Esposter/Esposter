import { GcgReactionKind } from "#src/models/gcg/GcgReactionKind";

// The reaction each of the standard rule's reaction ids makes, the rule holding the element pair each id is made of
export const GcgReactionIdKindMap: Readonly<Record<number, GcgReactionKind>> = {
  101: GcgReactionKind.Melt,
  102: GcgReactionKind.Vaporize,
  103: GcgReactionKind.Overloaded,
  104: GcgReactionKind.Superconduct,
  105: GcgReactionKind.ElectroCharged,
  106: GcgReactionKind.Frozen,
  107: GcgReactionKind.Swirl,
  108: GcgReactionKind.Swirl,
  109: GcgReactionKind.Swirl,
  110: GcgReactionKind.Swirl,
  111: GcgReactionKind.Crystallize,
  112: GcgReactionKind.Crystallize,
  113: GcgReactionKind.Crystallize,
  114: GcgReactionKind.Crystallize,
  115: GcgReactionKind.Burning,
  116: GcgReactionKind.Bloom,
  117: GcgReactionKind.Quicken,
};
