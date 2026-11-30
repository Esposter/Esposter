import type { GcgCard } from "#src/models/gcg/GcgCard";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { checkIsGcgEquipment } from "#src/services/gcg/checkIsGcgEquipment";
import { GCG_SUPPORT_LIMIT } from "#src/services/gcg/constants";

// Whether a card's zone has room for it and its target takes it: a support zone of its size, one card of each equipment
// Kind a character holds, and a target for equipment alone
export const checkCanPlaceGcgCard = (side: GcgSideState, card: GcgCard, targetIndex: number | undefined): boolean => {
  if (card.kind === GcgCardKind.Support) return side.supports.length < GCG_SUPPORT_LIMIT;
  if (!checkIsGcgEquipment(card)) return true;
  const target = targetIndex === undefined ? undefined : side.characters.at(targetIndex);
  return (
    target !== undefined &&
    !target.equipments.some((zoneCard) => side.cards.find(({ id }) => id === zoneCard.cardId)?.kind === card.kind)
  );
};
