import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { createGcgZoneCard } from "#src/services/gcg/effects/createGcgZoneCard";
import { refreshOrStack } from "#src/services/gcg/effects/refreshOrStack";

// Puts a summon or a combat status on its zone, or, when that card is already there, places it again: each count
// Is refreshed or stacked, its rounds and its usages alike, by the card's own starting counts and the most it holds
export const placeGcgZoneCard = (zoneCards: GcgZoneCard[], cardId: number, module: GcgCardModule): void => {
  const onField = zoneCards.find((zoneCard) => zoneCard.cardId === cardId);
  if (!onField) {
    zoneCards.push(createGcgZoneCard(cardId, module));
    return;
  }
  onField.rounds = refreshOrStack(onField.rounds, module.initialRounds, module.maxRounds);
  onField.usages = refreshOrStack(onField.usages, module.initialUsages, module.maxUsages);
};
