import type { OrderedValueSet } from "@esposter/shared";

// The bag's tabs, each a kind of item the game files apart, in the order the game shows them across the bag's head
export const ItemCategory = {
  Weapon: "Weapon",
  Artifact: "Artifact",
  CharacterDevelopmentItem: "CharacterDevelopmentItem",
  Food: "Food",
  Material: "Material",
  Gadget: "Gadget",
  Quest: "Quest",
  PreciousItem: "PreciousItem",
  Furnishing: "Furnishing",
} as const satisfies OrderedValueSet;
export type ItemCategory = (typeof ItemCategory)[keyof typeof ItemCategory];
export const ItemCategories: readonly ItemCategory[] = Object.values(ItemCategory);
