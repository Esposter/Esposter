import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { checkIsGcgRoundUseLeft } from "#src/services/gcg/effects/checkIsGcgRoundUseLeft";

// Records a card's use this Round on its side, and reports whether it was recorded. A use is recorded while the side
// Has recorded the card fewer times than the limit this Round, so a once-per-Round effect, with the default limit of
// One, records nothing on a second use and reports false
export const recordGcgRoundUse = (side: GcgSideState, cardId: number, limit = 1): boolean => {
  if (!checkIsGcgRoundUseLeft(side, cardId, limit)) return false;
  side.usedCardIds.push(cardId);
  return true;
};
