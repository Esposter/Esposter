import type { LunarReactionType } from "#src/models/combat/LunarReactionType";
import type { ReactionType } from "#src/models/combat/ReactionType";

import { LunarReactionTypes } from "#src/models/combat/LunarReactionType";

const LUNAR_REACTION_TYPES = new Set<ReactionType>(LunarReactionTypes);
// Whether a reaction is one of the Lunar reactions, whose damage is Lunar
export const checkIsLunarReactionType = (reactionType: ReactionType): reactionType is LunarReactionType =>
  LUNAR_REACTION_TYPES.has(reactionType);
