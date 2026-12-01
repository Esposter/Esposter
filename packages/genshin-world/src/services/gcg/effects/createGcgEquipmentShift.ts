import type { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { findGcgShiftSource } from "#src/services/gcg/effects/findGcgShiftSource";
import { takeOne } from "@esposter/shared";

// A card that shifts one equipment of a kind from one of its side's characters to the character chosen, which holds
// None of that kind. A weapon moves only to a character of its weapon type, and an artifact to any other. The moved
// Equipment's once-a-round limit is reset, so it may be used again on its new character
export const createGcgEquipmentShift = (kind: GcgCardKind): Pick<GcgCardModule, "checkIsPlayable" | "play"> => ({
  checkIsPlayable: ({ duel, sideIndex }, targetIndex) =>
    findGcgShiftSource(takeOne(duel.sides, sideIndex), kind, targetIndex) !== undefined,
  play: ({ duel, sideIndex }, targetIndex) => {
    const side = takeOne(duel.sides, sideIndex);
    const source = findGcgShiftSource(side, kind, targetIndex);
    if (!source || targetIndex === undefined) return;
    const sourceCharacter = takeOne(side.characters, source.characterIndex);
    const zoneCard = sourceCharacter.equipments.at(source.equipmentIndex);
    if (!zoneCard) return;
    sourceCharacter.equipments = sourceCharacter.equipments.toSpliced(source.equipmentIndex, 1);
    takeOne(side.characters, targetIndex).equipments.push(zoneCard);
    side.usedCardIds = side.usedCardIds.filter((cardId) => cardId !== zoneCard.cardId);
  },
});
