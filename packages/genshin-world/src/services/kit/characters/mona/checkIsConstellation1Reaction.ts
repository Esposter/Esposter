import type { KitReaction } from "#src/models/kit/KitReaction";

import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { Element } from "#src/models/shared/Element";
import { CONSTELLATION_1_REACTION_TYPES } from "#src/services/kit/characters/mona/constants";

// Whether a reaction is one Constellation 1 enhances: the Hydro-related reactions, and a Swirl that absorbed Hydro
export const checkIsConstellation1Reaction = ({ element, reactionType }: KitReaction): boolean =>
  CONSTELLATION_1_REACTION_TYPES.has(reactionType) ||
  (reactionType === TransformativeReactionType.Swirl && element === Element.Hydro);
