import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgRule } from "#src/models/gcg/GcgRule";
import type { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { applyGcgStandbyPiercing } from "#src/services/gcg/applyGcgStandbyPiercing";
import { takeOne } from "@esposter/shared";

// Tells the cards attached to a character whose shield a hit has just depleted. Each may answer with piercing DMG,
// Which every opposing character takes, the active one and those on standby alike, from the side the character is on
export const notifyGcgShieldDepleted = (
  duel: GcgDuel,
  sideIndex: number,
  character: GcgCharacterState,
  rule: GcgRule,
  dealDamage: typeof applyGcgDamage,
): void => {
  const characterIndex = takeOne(duel.sides, sideIndex).characters.indexOf(character);
  for (const zoneCard of [...character.equipments, ...character.statuses]) {
    const value = duel.cardModules
      .get(zoneCard.cardId)
      ?.onShieldDepleted?.({ characterIndex, duel, sideIndex }, zoneCard);
    if (!value) continue;
    dealDamage(duel, sideIndex, { damageType: GcgDamageKind.Piercing, value }, rule, { duel, sideIndex });
    applyGcgStandbyPiercing(duel, sideIndex, value);
  }
};
