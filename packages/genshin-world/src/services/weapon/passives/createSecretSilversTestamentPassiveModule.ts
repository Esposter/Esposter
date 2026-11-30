import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { AttackTag } from "#src/models/combat/AttackTag";
import { takeOne } from "@esposter/shared";

// Secret Silver's Testament at its rank: a static Elemental Burst DMG, raised by the rank's second amount while the
// Wielder's burst costs no more than 60 Energy, and by its third amount while the burst costs no more than 40
export const createSecretSilversTestamentPassiveModule = (params: number[]): PassiveModule => {
  const staticDamageBonus = takeOne(params, 0);
  return {
    getStrikeDamageBonus: (strike) => {
      if (strike.attackTag !== AttackTag.ElementalBurst) return 0;
      const { burstEnergyCost } = strike.combatant.kit;
      if (burstEnergyCost <= 40) return staticDamageBonus + takeOne(params, 2);
      if (burstEnergyCost <= 60) return staticDamageBonus + takeOne(params, 1);
      return staticDamageBonus;
    },
  };
};
