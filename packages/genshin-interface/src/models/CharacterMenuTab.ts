// The character screen's tabs
export const CharacterMenuTab = {
  Artifacts: "Artifacts",
  Attributes: "Attributes",
  Constellation: "Constellation",
  Profile: "Profile",
  Talents: "Talents",
  Weapons: "Weapons",
} as const;
export type CharacterMenuTab = (typeof CharacterMenuTab)[keyof typeof CharacterMenuTab];
// In the order the game lists them down the screen's right
export const CharacterMenuTabs: readonly CharacterMenuTab[] = [
  CharacterMenuTab.Attributes,
  CharacterMenuTab.Weapons,
  CharacterMenuTab.Artifacts,
  CharacterMenuTab.Constellation,
  CharacterMenuTab.Talents,
  CharacterMenuTab.Profile,
];
