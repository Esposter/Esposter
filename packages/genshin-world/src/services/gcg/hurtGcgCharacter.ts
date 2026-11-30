import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { notifyGcgDamageTaken } from "#src/services/gcg/notifyGcgDamageTaken";
import { takeOne } from "@esposter/shared";

// A hit takes its shield's points off first, unless it is piercing, and a character at no HP takes nothing more. A
// Character still standing that lost HP or shield to it hears that it took the DMG, from the side it is on
export const hurtGcgCharacter = (
  duel: GcgDuel,
  sourceSideIndex: number,
  character: GcgCharacterState,
  value: number,
  { isPiercing }: { isPiercing: boolean },
): void => {
  if (character.hp <= 0) return;
  const sideIndex = 1 - sourceSideIndex;
  const hpBefore = character.hp;
  const shieldBefore = character.shield;
  let remainingValue = value;
  if (!isPiercing) {
    const absorbedValue = Math.min(character.shield, remainingValue);
    character.shield -= absorbedValue;
    remainingValue -= absorbedValue;
  }
  character.hp = Math.max(0, character.hp - remainingValue);
  if (character.hp > 0 && (character.hp < hpBefore || character.shield < shieldBefore))
    notifyGcgDamageTaken(duel, sideIndex, takeOne(duel.sides, sideIndex).characters.indexOf(character), character);
};
