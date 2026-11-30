import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { addPassiveStack } from "#src/services/kit/effects/addPassiveStack";
import { EAGLE_SPEAR_ID } from "#src/services/weapon/passives/constants";
import { takeOne } from "@esposter/shared";

// Eagle Spear of Justice at its rank: each hit its wielder deals raises its ATK by the rank's percentage per stack, up
// To seven stacks, which last six seconds from the last gained, a stack at most once every 0.3 seconds. While the
// Wielder holds the maximum, its DMG dealt is raised by the rank's second number, a buff the stacks carry. Provisional:
// Every hit counts, a passive's own queued hit too, since the text says only "on hit"
export const createEagleSpearOfJusticePassiveModule = (params: number[]): PassiveModule => {
  const attackPercentage = takeOne(params, 0);
  const maximumDamageBonus = takeOne(params, 1);
  return {
    onKitEvent: (event, context, combatant) => {
      if (event.kind !== KitEventKind.DamageTaken || event.striker.characterId !== combatant.characterId) return;
      addPassiveStack(context.kitEffectState, combatant.characterId, {
        cooldownSeconds: 0.3,
        id: EAGLE_SPEAR_ID,
        maximumBonuses: [{ amount: maximumDamageBonus, attribute: Attribute.AllDamageBonus }],
        maximumStacks: 7,
        perStackBonuses: [{ amount: attackPercentage, attribute: Attribute.AttackPercent }],
        seconds: 6,
      });
    },
  };
};
