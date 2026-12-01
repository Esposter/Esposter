// The preset a user's virtual background setting names. The value is stored, so it is the name, never the url: the url
// Is the bundle's, and a rebuild changes it. Each member's value is its key
export const CallVirtualBackground = {
  Aurora: "Aurora",
  Forest: "Forest",
  Studio: "Studio",
  Sunrise: "Sunrise",
} as const;
export type CallVirtualBackground = (typeof CallVirtualBackground)[keyof typeof CallVirtualBackground];
// The order the picker lists the presets in
export const CallVirtualBackgrounds = [
  CallVirtualBackground.Sunrise,
  CallVirtualBackground.Forest,
  CallVirtualBackground.Aurora,
  CallVirtualBackground.Studio,
];
