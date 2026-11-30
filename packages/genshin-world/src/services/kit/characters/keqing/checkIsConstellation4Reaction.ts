import type { Reaction } from "#src/models/combat/Reaction";

import { ReactionType } from "#src/models/combat/ReactionType";
import { Element } from "#src/models/shared/Element";
import { CONSTELLATION_4_REACTIONS } from "#src/services/kit/characters/keqing/constants";

export const checkIsConstellation4Reaction = ({ element, reactionType }: Reaction): boolean =>
  CONSTELLATION_4_REACTIONS.has(reactionType) ||
  ((reactionType === ReactionType.Swirl || reactionType === ReactionType.Crystallize) && element === Element.Electro);
