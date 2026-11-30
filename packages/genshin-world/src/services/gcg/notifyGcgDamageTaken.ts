import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { GcgSkillKind } from "#src/models/gcg/GcgSkillKind";

// A character that took DMG and is still standing: its equipments and statuses hear it first, then its passive skills,
// Each told which character it is on
export const notifyGcgDamageTaken = (
  duel: GcgDuel,
  sideIndex: number,
  characterIndex: number,
  character: GcgCharacterState,
): void => {
  const context: GcgEffectContext = { characterIndex, duel, sideIndex };
  for (const zoneCard of [...character.equipments, ...character.statuses])
    duel.cardModules.get(zoneCard.cardId)?.onDamageTaken?.(context, zoneCard);
  for (const skill of character.character.skills)
    if (skill.kind === GcgSkillKind.Passive)
      duel.skillModules.get(skill.effect)?.afterDamageTaken?.({ ...context, skill });
};
