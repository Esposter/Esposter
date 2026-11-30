import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";

// The cards a cost's reductions are read from: the field of the character paying, then every other character's
// Equipments And statuses, since a side-wide card reduces a cost whoever pays it (a switch's incoming character among
// Them). A card that Reduces only its own holder's costs checks that the holder is the active character, the one paying
export const listGcgCostCards = (side: GcgSideState, characterIndex: number): GcgZoneCard[] => [
  ...listGcgFieldCards(side, characterIndex),
  ...side.characters.flatMap((character, index) =>
    index === characterIndex ? [] : [...character.equipments, ...character.statuses],
  ),
];
