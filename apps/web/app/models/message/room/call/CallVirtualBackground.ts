import type { OrderedValueSet } from "@esposter/shared";

// The preset a user's virtual background setting names. The value is stored, so it is the name, never the url: the url
// Is the bundle's, and a rebuild changes it. Each member's value is its key, and the order is the picker's
export const CallVirtualBackground = {
  Sunrise: "Sunrise",
  Forest: "Forest",
  Aurora: "Aurora",
  Studio: "Studio",
} as const satisfies OrderedValueSet;
export type CallVirtualBackground = (typeof CallVirtualBackground)[keyof typeof CallVirtualBackground];
export const CallVirtualBackgrounds = Object.values(CallVirtualBackground);
