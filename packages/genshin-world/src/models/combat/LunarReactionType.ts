import type { OrderedValueSet } from "@esposter/shared";

// The reactions a Moonsign character's Benediction turns its party's own into, whose damage is Lunar: Electro-Charged
// Becomes Lunar-Charged, Bloom Lunar-Bloom, and the Crystallize of Hydro Lunar-Crystallize. In the order gcsim reads
// Them, which breaks a tie in gravity toward the first
export const LunarReactionType = {
  LunarCharged: "LunarCharged",
  LunarBloom: "LunarBloom",
  LunarCrystallize: "LunarCrystallize",
} as const satisfies OrderedValueSet;
export type LunarReactionType = (typeof LunarReactionType)[keyof typeof LunarReactionType];

export const LunarReactionTypes: readonly LunarReactionType[] = Object.values(LunarReactionType);
