import type { AbyssChallenge } from "#src/models/spiralAbyss/AbyssChallenge";

import { checkIsAbyssChallengeCleared } from "#src/services/spiralAbyss/checkIsAbyssChallengeCleared";
import { defeatAbyssHalf } from "#src/services/spiralAbyss/defeatAbyssHalf";

// The challenge once its current half is defeated: the next half is taken up, unless the chamber has no half left
export const advanceAbyssHalf = (challenge: AbyssChallenge): AbyssChallenge =>
  checkIsAbyssChallengeCleared(challenge) ? challenge : defeatAbyssHalf(challenge);
