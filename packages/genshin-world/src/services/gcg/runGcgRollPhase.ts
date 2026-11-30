import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { GcgCardIdModuleMap } from "#src/services/gcg/cards/gcgCardIdModuleMap";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { getGcgTurnOrderSideIndices } from "#src/services/gcg/getGcgTurnOrderSideIndices";
import { takeOne } from "@esposter/shared";

// Runs the roll-phase hooks of every card each side has on the field, the round's first side first, once its dice are
// Rolled
export const runGcgRollPhase = (duel: GcgDuel): void => {
  for (const sideIndex of getGcgTurnOrderSideIndices(duel))
    for (const zoneCard of listGcgFieldCards(takeOne(duel.sides, sideIndex), undefined))
      GcgCardIdModuleMap.get(zoneCard.cardId)?.onRollPhase?.({ duel, sideIndex }, zoneCard);
};
