import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

export const checkIsGcgZoneCardSpent = (zoneCard: GcgZoneCard, cardModules: GcgDuel["cardModules"]): boolean => {
  const module = cardModules.get(zoneCard.cardId);
  return (
    (module?.initialUsages !== undefined && zoneCard.usages <= 0) ||
    (module?.initialRounds !== undefined && zoneCard.rounds <= 0)
  );
};
