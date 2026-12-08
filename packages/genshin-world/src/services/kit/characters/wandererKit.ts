import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { CONSTELLATION_1, CONSTELLATION_6 } from "#src/services/kit/constants";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";

export const WANDERER_CHARACTER_ID = 10_000_075;
// Constellation 1's Attack SPD, and Constellation 6's extra Kuugo: Fushoudan, from the table's paramList
const CONSTELLATION_1_NORMAL_ATTACK_SPEED_BONUS = 0.1;
const CONSTELLATION_6_EXTRA_INSTANCE_MULTIPLIER = 0.4;
// Wanderer's behaviour: Hanega: Song of the Wind enters Windfavored for as long as its skydweller points last, whose
// Strikes and charged attack take the skill's bonus and whose burst plays its fall. The framework builds a stance's own
// Dash and jump, the resource they spend and a skill's swap lock, which this kit does not play yet: his Dash and Jump
// While Windfavored and his skydweller swap lock are not built. His Ascension effects are not built either
// Constellation 1's Attack SPD is built on Kuugo: Fushoudan, the normal attacks. Kuugo: Toufukai is the charged attack,
// Whose speed the engine does not change, and the Gales of Reverie arrows wait on his Ascension talent
// Constellation 2 needs the skydweller points, which the kit does not drain or track
// Constellation 4 needs the Jade-Claimed Flower's extra buff, which the kit does not build
// Constellation 6's extra Kuugo: Fushoudan instance is built, its Kuugoryoku restoration waits on the points
export const createWandererKitBehaviour = ({ readSeconds, readStance }: KitRecordReader): KitBehaviour => {
  const windfavoredSeconds = readSeconds("windfavored");
  // The Windfavored strikes and charged attack are Normal and Charged Attack DMG, gcsim's AttackTagNormal in
  // "wanderer/attack.go"'s WindfavoredAttack and AttackTagExtra in wanderer/charge.go's WindfavoredChargeAttack
  const windfavored = readStance("windfavored");
  return {
    // Constellation 6: each Kuugo: Fushoudan hit deals an extra instance at the hit's position, of 40% of its DMG
    getNormalAttackExtraHit: ({ activeCombatant, kitEffectState }, hit) =>
      activeCombatant.constellationCount >= CONSTELLATION_6 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId) !== undefined
        ? { ...hit, talentMultiplier: hit.talentMultiplier * CONSTELLATION_6_EXTRA_INSTANCE_MULTIPLIER }
        : undefined,
    // Constellation 1: Kuugo: Fushoudan is faster by 10% while Windfavored
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState }) =>
      activeCombatant.constellationCount >= CONSTELLATION_1 &&
      findKitStance(kitEffectState.effects, activeCombatant.characterId) !== undefined
        ? CONSTELLATION_1_NORMAL_ATTACK_SPEED_BONUS
        : 0,
    skill: {
      onStart: ({ activeCombatant: combatant, kitEffectState }) => {
        enterKitStance(kitEffectState, combatant, windfavored, windfavoredSeconds);
      },
    },
  };
};
