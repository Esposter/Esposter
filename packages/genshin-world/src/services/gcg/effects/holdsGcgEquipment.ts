import type { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";
import type { GcgZoneCard } from "#src/models/gcg/GcgZoneCard";

import { checkIsGcgZoneCardOfKind } from "#src/services/gcg/effects/checkIsGcgZoneCardOfKind";

export const holdsGcgEquipment = (side: GcgSideState, equipments: GcgZoneCard[], kind: GcgCardKind): boolean =>
  equipments.some((zoneCard) => checkIsGcgZoneCardOfKind(side, zoneCard, kind));
