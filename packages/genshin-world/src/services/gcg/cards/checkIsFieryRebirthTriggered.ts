import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";

import { FIERY_REBIRTH_ID } from "#src/services/gcg/cards/constants";

export const checkIsFieryRebirthTriggered = (character: GcgCharacterState): boolean =>
  character.statuses.some(({ cardId, counter }) => cardId === FIERY_REBIRTH_ID && counter > 0);
