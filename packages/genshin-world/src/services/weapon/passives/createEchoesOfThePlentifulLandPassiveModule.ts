import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { getKitMaxHealth } from "#src/services/kit/effects/getKitMaxHealth";
import { takeOne } from "@esposter/shared";

// Echoes of the Plentiful Land at its rank: an Elemental Skill its wielder uses grants the Jade-Forged Crown, which
// Raises its Normal Attack DMG by the rank's share for each whole thousand of its Max HP, up to the rank's maximum, for
// The rank's seconds
export const createEchoesOfThePlentifulLandPassiveModule = (params: number[]): PassiveModule => {
  const amountPerStep = takeOne(params, 0);
  const maximumAmount = takeOne(params, 1);
  const seconds = takeOne(params, 2);
  return {
    onKitEvent: (event, { characterIdCombatantMap, kitEffectState, party }, combatant) => {
      if (event.kind !== KitEventKind.SkillUsed || event.characterId !== combatant.characterId) return;
      const steps = Math.floor(
        getKitMaxHealth(combatant, kitEffectState.effects, party, characterIdCombatantMap) / 1000,
      );
      buffKitMember(kitEffectState, combatant.characterId, {
        amount: Math.min(steps * amountPerStep, maximumAmount),
        attribute: Attribute.NormalAttackDamageBonus,
        secondsRemaining: seconds,
        source: "jadeForgedCrown",
      });
    },
  };
};
