import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { takeOne } from "@esposter/shared";

// A card attached to a character that would be defeated may answer it, restoring the HP the card names.
// Only the first card to answer takes it, and the cards then attached to the character hear the replacement.
export const replaceGcgDefeat = (duel: GcgDuel, sideIndex: number, characterIndex: number): boolean => {
  const character = takeOne(takeOne(duel.sides, sideIndex).characters, characterIndex);
  const context: GcgEffectContext = { characterIndex, duel, sideIndex };
  for (const zoneCard of [...character.equipments, ...character.statuses]) {
    const hp = duel.cardModules.get(zoneCard.cardId)?.replaceDefeat?.(context, zoneCard);
    if (hp === undefined) continue;
    character.hp = hp;
    for (const heard of [...character.equipments, ...character.statuses])
      duel.cardModules.get(heard.cardId)?.onDefeatReplaced?.(context, heard);
    return true;
  }
  return false;
};
