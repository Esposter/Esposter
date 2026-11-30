import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgSkill } from "#src/models/gcg/GcgSkill";

import { listGcgStandingCharacters } from "#src/services/gcg/listGcgStandingCharacters";
import { pierceGcgCharacters } from "#src/services/gcg/pierceGcgCharacters";
import { pruneGcgZoneCards } from "#src/services/gcg/pruneGcgZoneCards";
import { settleGcgDefeats } from "#src/services/gcg/settleGcgDefeats";
import { takeOne } from "@esposter/shared";

// A piercing hit on each opposing character on standby, which no shield stops, as a skill's after-effect or an End
// Phase deals it past its target. Its side's field bears on it once, carrying the skill but not the Plunging
// Attack bonus. A defeated character is cleared, as an active one's would be
export const applyGcgStandbyPiercing = (
  duel: GcgDuel,
  sourceSideIndex: number,
  value: number,
  skill?: GcgSkill,
): GcgDealtDamage[] => {
  const standingBefore = listGcgStandingCharacters(duel);
  const targetSide = takeOne(duel.sides, 1 - sourceSideIndex);
  const dealt: GcgDealtDamage[] = [];
  const standbyCharacters = targetSide.characters.filter(
    (character, index) => index !== targetSide.activeIndex && character.hp > 0,
  );
  pierceGcgCharacters(duel, sourceSideIndex, standbyCharacters, value, dealt, skill);
  settleGcgDefeats(duel, standingBefore);
  for (const sideIndex of duel.sides.keys()) pruneGcgZoneCards(duel, sideIndex);
  return dealt;
};
