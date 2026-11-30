import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { findGcgZoneCardOwner } from "#src/services/gcg/effects/findGcgZoneCardOwner";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { takeOne } from "@esposter/shared";

// Tells the cards on a side's field that an opposing character was defeated, each with the index of the character it is
// Attached to
export const notifyGcgOpposingDefeat = (duel: GcgDuel, sideIndex: number): void => {
  const side = takeOne(duel.sides, sideIndex);
  for (const zoneCard of listGcgFieldCards(side, undefined))
    duel.cardModules
      .get(zoneCard.cardId)
      ?.onOpposingDefeated?.(
        { characterIndex: findGcgZoneCardOwner(side.characters, zoneCard), duel, sideIndex },
        zoneCard,
      );
};
