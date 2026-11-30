import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { modifyGcgDamageDealt } from "#src/services/gcg/effects/modifyGcgDamageDealt";
import { hurtGcgCharacter } from "#src/services/gcg/hurtGcgCharacter";
import { recordGcgHit } from "#src/services/gcg/recordGcgHit";

// A piercing hit on each of the given opposing characters, which no shield stops. Its modifiers come from the side
// It is dealt from, and from the skill it comes from
export const pierceGcgCharacters = (
  duel: GcgDuel,
  sourceSideIndex: number,
  targets: GcgCharacterState[],
  value: number,
  dealt: GcgDealtDamage[],
  skill?: GcgSkill,
): void => {
  if (targets.length === 0) return;
  const piercing = modifyGcgDamageDealt(
    { duel, sideIndex: sourceSideIndex, skill },
    { damageType: GcgDamageKind.Piercing, value },
  ).value;
  for (const target of targets) {
    recordGcgHit(dealt, target, GcgDamageKind.Piercing);
    hurtGcgCharacter(duel, sourceSideIndex, target, piercing, { isPiercing: true });
  }
};
