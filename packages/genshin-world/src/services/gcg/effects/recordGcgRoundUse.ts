import type { GcgSideState } from "#src/models/gcg/GcgSideState";

// Records a card's use this Round on its side, and reports whether it was the first one. A once-per-Round effect
// Runs once a Round, so a second use records nothing and reports false
export const recordGcgRoundUse = (side: GcgSideState, cardId: number): boolean => {
  if (side.usedCardIds.includes(cardId)) return false;
  side.usedCardIds.push(cardId);
  return true;
};
