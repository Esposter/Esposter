import type { OrderedValueSet } from "@esposter/shared";

// The game's kinds of wish, each with its own rates and its own counters: the beginners' wish, the character event
// Wish, its second banner included, the weapon event wish and the standard wish, in the order the game shows them
// Across the wish screen's head
export const BannerKind = {
  Beginners: "Beginners",
  CharacterEvent: "CharacterEvent",
  WeaponEvent: "WeaponEvent",
  Standard: "Standard",
} as const satisfies OrderedValueSet;
export type BannerKind = (typeof BannerKind)[keyof typeof BannerKind];
export const BannerKinds: readonly BannerKind[] = Object.values(BannerKind);
