import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { GroundPoint } from "genshin-engine";

import { Attribute } from "#src/models/character/Attribute";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import {
  CHILI_PEPPER_ATTACK_SHARE,
  CHILI_PEPPER_BUFF_SECONDS,
  CHILI_PEPPER_PICKUP_RADIUS,
  CHILI_PEPPER_SECONDS,
  CHILI_PEPPER_SOURCE,
} from "#src/services/kit/characters/xiangling/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";

// Guoba's chili pepper, cast where Guoba disappears for its seconds, which the body on the field picks up by standing
// Within its reach: the character on the field gains its ATK, as a flat share of its base ATK, and the pepper is gone
export const castChiliPepper = (
  kitEffectState: KitEffectState,
  owner: Combatant,
  centre: GroundPoint,
  guobaSeconds: number,
): void => {
  const chiliPepper = castKitField(kitEffectState, owner.characterId, centre, {
    nextTickSeconds: guobaSeconds,
    onTick: ({ activeCombatant, kitEffectState: tickKitEffectState }) => {
      buffKitMember(tickKitEffectState, activeCombatant.characterId, {
        amount: CHILI_PEPPER_ATTACK_SHARE * activeCombatant.attributes.attributeTotalMap[Attribute.BaseAttack],
        attribute: Attribute.Attack,
        secondsRemaining: CHILI_PEPPER_BUFF_SECONDS,
        source: CHILI_PEPPER_SOURCE,
      });
      removeKitEffects(tickKitEffectState, (effect) => effect === chiliPepper);
    },
    radius: CHILI_PEPPER_PICKUP_RADIUS,
    secondsRemaining: guobaSeconds + CHILI_PEPPER_SECONDS,
    tickIntervalSeconds: FIXED_STEP_SECONDS,
  });
};
