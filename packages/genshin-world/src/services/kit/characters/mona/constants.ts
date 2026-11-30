import type { ReactionType } from "#src/models/combat/ReactionType";

import { AmplifyingReactionType } from "#src/models/combat/AmplifyingReactionType";
import { LunarReactionType } from "#src/models/combat/LunarReactionType";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";

// The Omen Stellaris Phantasm's bubble leaves on the enemy it held as it bursts, as the wiki's Stellaris Phantasm page
// Gives it
// https://genshin-impact.fandom.com/wiki/Stellaris_Phantasm
export const OMEN_STATUS_ID = "mona-omen";
export const CONSTELLATION_1_REACTION_TYPES = new Set<ReactionType>([
  AmplifyingReactionType.Vaporize,
  LunarReactionType.LunarCharged,
  LunarReactionType.LunarCrystallize,
  TransformativeReactionType.ElectroCharged,
]);
export const CONSTELLATION_6_MAX_STACKS = 3;
export const CONSTELLATION_6_CLOCK_SECONDS = 1;
export const CONSTELLATION_6_BUFF_SECONDS = 8;
export const CONSTELLATION_6_SPRINT_GRACE_SECONDS = 0.1;
export const CONSTELLATION_6_CLOCK_STATUS_ID = "mona-constellation-6-clock";
export const CONSTELLATION_6_SPRINT_STATUS_ID = "mona-constellation-6-sprinting";
export const CONSTELLATION_6_BUFF_STATUS_ID = "mona-constellation-6-buff";
