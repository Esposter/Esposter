import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { applyGcgDamage } from "#src/services/gcg/applyGcgDamage";
import { applyGcgStandbyPiercing } from "#src/services/gcg/applyGcgStandbyPiercing";
import { GcgCardIdModuleMap } from "#src/services/gcg/cards/gcgCardIdModuleMap";
import { findGcgZoneCardOwner } from "#src/services/gcg/effects/findGcgZoneCardOwner";
import { listGcgFieldCards } from "#src/services/gcg/effects/listGcgFieldCards";
import { pruneGcgZoneCards } from "#src/services/gcg/pruneGcgZoneCards";

// Runs the end-phase hooks of the cards on the field, the first side first.
// Then it ages every card that lasts rounds by one, and takes off the cards those hooks and the ageing spent.
export const runGcgEndPhase = (duel: GcgDuel): void => {
  for (const [sideIndex, side] of duel.sides.entries())
    for (const zoneCard of listGcgFieldCards(side, undefined)) {
      const module = GcgCardIdModuleMap.get(zoneCard.cardId);
      if (module?.endPhaseStandbyPiercing) applyGcgStandbyPiercing(duel, sideIndex, module.endPhaseStandbyPiercing);
      const context = { characterIndex: findGcgZoneCardOwner(side.characters, zoneCard), duel, sideIndex };
      const damage = module?.onEndPhase?.(context, zoneCard);
      if (damage) applyGcgDamage(duel, sideIndex, damage, duel.rule, context);
    }
  for (const side of duel.sides)
    for (const zoneCard of listGcgFieldCards(side, undefined))
      if (GcgCardIdModuleMap.get(zoneCard.cardId)?.initialRounds !== undefined && zoneCard.rounds > 0)
        zoneCard.rounds -= 1;
  for (const sideIndex of duel.sides.keys()) pruneGcgZoneCards(duel, sideIndex);
};
