import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { checkIsGcgZoneCardOfKind } from "#src/services/gcg/effects/checkIsGcgZoneCardOfKind";
import { holdsGcgEquipment } from "#src/services/gcg/effects/holdsGcgEquipment";

// The first equipment of the kind a standing character other than the target holds, that the target may take, with
// Where it sits
export const findGcgShiftSource = (
  side: GcgSideState,
  kind: GcgCardKind,
  targetIndex: number | undefined,
): { characterIndex: number; equipmentIndex: number } | undefined => {
  const target = targetIndex === undefined ? undefined : side.characters.at(targetIndex);
  if (!target || target.hp <= 0 || holdsGcgEquipment(side, target.equipments, kind)) return undefined;
  for (const [characterIndex, character] of side.characters.entries()) {
    if (characterIndex === targetIndex || character.hp <= 0) continue;
    if (kind === GcgCardKind.Weapon && character.character.weapon !== target.character.weapon) continue;
    const equipmentIndex = character.equipments.findIndex((zoneCard) => checkIsGcgZoneCardOfKind(side, zoneCard, kind));
    if (equipmentIndex !== -1) return { characterIndex, equipmentIndex };
  }
  return undefined;
};
