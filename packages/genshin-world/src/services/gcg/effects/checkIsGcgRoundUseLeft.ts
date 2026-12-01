import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { countGcgCardUses } from "#src/services/gcg/effects/countGcgCardUses";

// Whether a card may be used once more this Round on its side, which it may while the side has recorded it fewer times
// Than its limit. A card whose check comes ahead of its use reads this, and recordGcgRoundUse makes the use itself
export const checkIsGcgRoundUseLeft = (side: GcgSideState, cardId: number, limit = 1): boolean =>
  countGcgCardUses(side, cardId) < limit;
