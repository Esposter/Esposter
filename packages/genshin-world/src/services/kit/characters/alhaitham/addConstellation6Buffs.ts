import type { ConstellationBuffs } from "#src/models/kit/characters/alhaitham/ConstellationBuffs";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import { CONSTELLATION_6_SOURCE } from "#src/services/kit/characters/alhaitham/constants";
import { findKitBuff } from "#src/services/kit/characters/alhaitham/findKitBuff";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";

// Adds Constellation 6's CRIT for each Mirror past three, where a further one extends the buff already on him
export const addConstellation6Buffs = (
  kitEffectState: KitEffectState,
  characterId: number,
  overflow: number,
  buffs: ConstellationBuffs,
): void => {
  for (let index = 0; index < overflow; index++) {
    const critical = findKitBuff(kitEffectState.effects, characterId, Attribute.CriticalRate, CONSTELLATION_6_SOURCE);
    if (critical) {
      critical.secondsRemaining += buffs.constellation6Seconds;
      const criticalDamage = findKitBuff(
        kitEffectState.effects,
        characterId,
        Attribute.CriticalDamage,
        CONSTELLATION_6_SOURCE,
      );
      if (criticalDamage) criticalDamage.secondsRemaining += buffs.constellation6Seconds;
      continue;
    }
    buffKitMember(kitEffectState, characterId, {
      amount: buffs.constellation6CriticalRate,
      attribute: Attribute.CriticalRate,
      secondsRemaining: buffs.constellation6Seconds,
      source: CONSTELLATION_6_SOURCE,
    });
    buffKitMember(kitEffectState, characterId, {
      amount: buffs.constellation6CriticalDamage,
      attribute: Attribute.CriticalDamage,
      secondsRemaining: buffs.constellation6Seconds,
      source: CONSTELLATION_6_SOURCE,
    });
  }
};
