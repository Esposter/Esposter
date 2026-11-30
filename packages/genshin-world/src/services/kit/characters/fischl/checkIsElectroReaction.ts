import type { Reaction } from "#src/models/combat/Reaction";

import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { ELECTRO_REACTION_TYPES } from "#src/services/kit/constants";

// Whether a reaction is Electro-related: one that always holds Electro, or a Swirl or Crystallize of Electro
export const checkIsElectroReaction = ({ element, reactionType }: Reaction): boolean =>
  ELECTRO_REACTION_TYPES.has(reactionType) ||
  ((reactionType === ReactionType.Swirl || reactionType === ReactionType.Crystallize) && element === Element.Electro);
