// The values are the Unicode modifiers themselves, which is what makes synthesis a concatenation, and the untoned
// `Default` is the empty string
export const SkinTone = {
  Dark: "🏿",
  Default: "",
  Light: "🏻",
  Medium: "🏽",
  MediumDark: "🏾",
  MediumLight: "🏼",
} as const;
export type SkinTone = (typeof SkinTone)[keyof typeof SkinTone];
// The swatch order: lightest to darkest after the untoned default
const SKIN_TONE_NAMES = ["Default", "Light", "MediumLight", "Medium", "MediumDark", "Dark"] as const;
// Keyed by the tone's name, since the untoned default's modifier is the empty string
export const SkinToneEntries = SKIN_TONE_NAMES.map((name) => [name, SkinTone[name]] as const);
export const SkinTones = SKIN_TONE_NAMES.map((name) => SkinTone[name]);
