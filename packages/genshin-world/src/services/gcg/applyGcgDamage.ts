import type { GcgDamage } from "#src/models/gcg/GcgDamage";
import type { GcgDealtDamage } from "#src/models/gcg/GcgDealtDamage";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";
import type { GcgRule } from "#src/models/gcg/GcgRule";

import { modifyGcgDamageDealt } from "#src/services/gcg/effects/modifyGcgDamageDealt";
import { hitGcgCharacter } from "#src/services/gcg/hitGcgCharacter";
import { listGcgStandingCharacters } from "#src/services/gcg/listGcgStandingCharacters";
import { notifyGcgShieldDepleted } from "#src/services/gcg/notifyGcgShieldDepleted";
import { pruneGcgZoneCards } from "#src/services/gcg/pruneGcgZoneCards";
import { reduceGcgReceivedDamage } from "#src/services/gcg/reduceGcgReceivedDamage";
import { settleGcgDefeats } from "#src/services/gcg/settleGcgDefeats";
import { takeOne } from "@esposter/shared";

// One damage from the side at sourceSideIndex to the opposing active character. Its side's field bears on it first,
// Every damage it deals alike, then the element applies its aura or reacts with the aura there, a reaction's damage and
// Effects settle with it, and a defeated character is cleared, with a side that has none standing losing the duel, and
// A side whose active fell with one standing owing a replacement. It returns each hit it landed on a standing
// Character, with the reaction that hit triggered
export const applyGcgDamage = (
  duel: GcgDuel,
  sourceSideIndex: number,
  damage: GcgDamage,
  rule: GcgRule,
  context: GcgEffectContext = { duel, sideIndex: sourceSideIndex },
): GcgDealtDamage[] => {
  const targetSideIndex = 1 - sourceSideIndex;
  const targetSide = takeOne(duel.sides, targetSideIndex);
  const standingBefore = listGcgStandingCharacters(duel);
  const dealt: GcgDealtDamage[] = [];
  const hit = targetSide.characters.at(targetSide.activeIndex);
  const shieldBefore = hit?.shield ?? 0;
  if (hit)
    hitGcgCharacter(
      duel,
      sourceSideIndex,
      hit,
      reduceGcgReceivedDamage(duel, targetSideIndex, modifyGcgDamageDealt(context, damage)),
      rule,
      dealt,
      context,
      applyGcgDamage,
    );
  settleGcgDefeats(duel, standingBefore);
  if (hit && shieldBefore > 0 && hit.shield === 0)
    notifyGcgShieldDepleted(duel, targetSideIndex, hit, rule, applyGcgDamage);
  for (const sideIndex of duel.sides.keys()) pruneGcgZoneCards(duel, sideIndex);
  return dealt;
};
