import type { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

// Whether a zone card on the side is of the kind given, by the side's card of its id
export const checkIsGcgZoneCardOfKind = (side: GcgSideState, zoneCard: GcgZoneCard, kind: GcgCardKind): boolean =>
  side.cards.find(({ id }) => id === zoneCard.cardId)?.kind === kind;
