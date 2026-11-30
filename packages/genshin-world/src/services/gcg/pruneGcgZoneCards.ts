import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { checkIsGcgZoneCardSpent } from "#src/services/gcg/checkIsGcgZoneCardSpent";
import { notifyGcgSummonsDisappeared } from "#src/services/gcg/effects/notifyGcgSummonsDisappeared";
import { filterGcgSideCards } from "#src/services/gcg/filterGcgSideCards";
import { takeOne } from "@esposter/shared";

// Takes off a side's field the cards whose usages or rounds have run out, then the cards their modules report as spent.
// Each summon that goes this way tells the side's supports that it disappeared, once for each summon.
export const pruneGcgZoneCards = (duel: GcgDuel): void => {
  for (const sideIndex of duel.sides.keys()) {
    const side = takeOne(duel.sides, sideIndex);
    const summonsBefore = [...side.summons];
    filterGcgSideCards(side, (zoneCard) => !checkIsGcgZoneCardSpent(zoneCard, duel.cardModules));
    filterGcgSideCards(side, (zoneCard) => !duel.cardModules.get(zoneCard.cardId)?.checkIsSpent?.(side, zoneCard));
    notifyGcgSummonsDisappeared(duel, sideIndex, summonsBefore);
  }
};
