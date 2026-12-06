import type { OrderedValueSet } from "@esposter/shared";

// The character screen's tabs, in the order the game lists them down the screen's right
export const CharacterMenuTab = {
  Attributes: "Attributes",
  Weapons: "Weapons",
  Artifacts: "Artifacts",
  Constellation: "Constellation",
  Talents: "Talents",
  Profile: "Profile",
} as const satisfies OrderedValueSet;
export type CharacterMenuTab = (typeof CharacterMenuTab)[keyof typeof CharacterMenuTab];
export const CharacterMenuTabs: readonly CharacterMenuTab[] = Object.values(CharacterMenuTab);
