import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { addPassiveStack } from "#src/services/kit/effects/addPassiveStack";
import { takeOne } from "@esposter/shared";

// Deathly Pact at its rank: each increase of the wielder's Bond of Life adds a stack of the rank's DMG bonus, up to
// Three, and every stack runs the rank's seconds from the latest increase, so the stacks end together. The rank's CRIT
// DMG line is a table line the weapon carries whatever its conditions, so this passive does not repeat it
export const createDeathlyPactPassiveModule = (params: number[]): PassiveModule => {
  const damageBonusPerStack = takeOne(params, 1);
  const seconds = takeOne(params, 2);
  return {
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (
        event.kind !== KitEventKind.HealthChanged ||
        event.characterId !== combatant.characterId ||
        event.bondOfLifeShare <= 0
      )
        return;
      addPassiveStack(kitEffectState, combatant.characterId, {
        id: "deathlyPact",
        maximumStacks: 3,
        perStackBonuses: [{ amount: damageBonusPerStack, attribute: Attribute.AllDamageBonus }],
        seconds,
      });
    },
  };
};
