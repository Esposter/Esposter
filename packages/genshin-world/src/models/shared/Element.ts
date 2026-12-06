import type { OrderedValueSet } from "@esposter/shared";

// The seven elements, each spelt as the game's own tables spell it, so a table read from the game parses into them.
// Their order is the order the game lays the elements out, as its loading row does
export const Element = {
  Pyro: "Fire",
  Hydro: "Water",
  Anemo: "Wind",
  Electro: "Electric",
  Dendro: "Grass",
  Cryo: "Ice",
  Geo: "Rock",
} as const satisfies OrderedValueSet;
export type Element = (typeof Element)[keyof typeof Element];
export const Elements: Element[] = Object.values(Element);
