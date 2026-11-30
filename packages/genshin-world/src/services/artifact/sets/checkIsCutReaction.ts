import type { Reaction } from "#src/models/combat/Reaction";
import type { ReactionType } from "#src/models/combat/ReactionType";

import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";

// A summon's reaction cuts only by a Hyperbloom, as gcsim's reduce takes it from any source
export const checkIsCutReaction = (
  cutReactionTypes: ReadonlySet<ReactionType>,
  { reactionType }: Reaction,
  isGadget?: true,
): boolean =>
  cutReactionTypes.has(reactionType) && (!isGadget || reactionType === TransformativeReactionType.Hyperbloom);
