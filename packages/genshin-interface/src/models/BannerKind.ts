// The game's kinds of wish, each with its own rates and its own counters: the character event wish, its second banner
// Included, the weapon event wish, the standard wish and the beginners' wish
export const BannerKind = {
  Beginners: "Beginners",
  CharacterEvent: "CharacterEvent",
  Standard: "Standard",
  WeaponEvent: "WeaponEvent",
} as const;
export type BannerKind = (typeof BannerKind)[keyof typeof BannerKind];
// In the order the game shows them across the wish screen's head
export const BannerKinds: readonly BannerKind[] = [
  BannerKind.Beginners,
  BannerKind.CharacterEvent,
  BannerKind.WeaponEvent,
  BannerKind.Standard,
];
