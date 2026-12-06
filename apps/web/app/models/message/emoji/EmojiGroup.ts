import type { OrderedValueSet } from "@esposter/shared";

// The values are verbatim the `group` every `unicode-emoji-json` record carries, so the dataset joins on them
// With no mapping table; a group that stops existing upstream stops having a tab by failing that lookup
// Declared in the order the category rail and the grid render in, CLDR's, Smileys first and Flags last
export const EmojiGroup = {
  SmileysAndEmotion: "Smileys & Emotion",
  PeopleAndBody: "People & Body",
  AnimalsAndNature: "Animals & Nature",
  FoodAndDrink: "Food & Drink",
  TravelAndPlaces: "Travel & Places",
  Activities: "Activities",
  Objects: "Objects",
  Symbols: "Symbols",
  Flags: "Flags",
} as const satisfies OrderedValueSet;
export type EmojiGroup = (typeof EmojiGroup)[keyof typeof EmojiGroup];
export const EmojiGroups = Object.values(EmojiGroup);
