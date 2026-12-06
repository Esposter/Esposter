import type { OrderedValueSet } from "@esposter/shared";

import { getKeys } from "@esposter/shared";

// The values are the Unicode modifiers themselves, which is what makes synthesis a concatenation, and the untoned
// `Default` is the empty string. The swatch order: lightest to darkest after the untoned default
export const SkinTone = {
  Default: "",
  Light: "🏻",
  MediumLight: "🏼",
  Medium: "🏽",
  MediumDark: "🏾",
  Dark: "🏿",
} as const satisfies OrderedValueSet;
export type SkinTone = (typeof SkinTone)[keyof typeof SkinTone];
// Keyed by the tone's name, since the untoned default's modifier is the empty string
export const SkinToneEntries = getKeys(SkinTone).map((name) => [name, SkinTone[name]] as const);
export const SkinTones = Object.values(SkinTone);
