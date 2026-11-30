import type { GcgCard } from "#src/models/gcg/GcgCard";
import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { checkIsGcgEquipment } from "#src/services/gcg/checkIsGcgEquipment";
import { createGcgZoneCard } from "#src/services/gcg/effects/createGcgZoneCard";
import { takeOne } from "@esposter/shared";

// Puts a played card where its kind keeps it: a support in the support zone, equipment on the target, an event nowhere
export const placeGcgCard = (
  side: GcgSideState,
  card: GcgCard,
  targetIndex: number | undefined,
  module: GcgCardModule,
): void => {
  if (card.kind === GcgCardKind.Support) side.supports.push(createGcgZoneCard(card.id, module));
  else if (checkIsGcgEquipment(card) && targetIndex !== undefined)
    takeOne(side.characters, targetIndex).equipments.push(createGcgZoneCard(card.id, module));
};
