import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import { castBlindSpot } from "#src/services/kit/characters/kinich/castBlindSpot";
import {
  NIGHTSOUL_BLESSING_SECONDS,
  NIGHTSOUL_MAXIMUM,
  NIGHTSOUL_POINTS_PER_SECOND,
} from "#src/services/kit/characters/kinich/constants";
import { gainLoopShotPoints } from "#src/services/kit/characters/kinich/gainLoopShotPoints";
import { CONSTELLATION_2, CONSTELLATION_4, NIGHTSOUL_BLESSING_STATUS_ID } from "#src/services/kit/constants";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { enterKitNightsoulBlessing } from "#src/services/kit/effects/enterKitNightsoulBlessing";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeRandom } from "@esposter/shared";

// Measured: gcsim (MIT) kinich/burst.go, the Ajaw's Dragon Breath is six lasers
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/kinich/burst.go
const DRAGON_BREATH_COUNT = 6;
// Constellation 2, Tiger Beetle's Palm: each enemy his Elemental Skill hits has its Dendro RES cut by 30% for 6
// Seconds, as the table's paramList 0.3 and 6 give
const CONSTELLATION_2_DENDRO_RESISTANCE_REDUCTION = 0.3;
const CONSTELLATION_2_SECONDS = 6;
const CONSTELLATION_2_STATUS: EnemyStatus = {
  damageTakenBonus: 0,
  id: "kinich-constellation-2",
  resistanceReduction: { [Element.Dendro]: CONSTELLATION_2_DENDRO_RESISTANCE_REDUCTION },
  secondsRemaining: CONSTELLATION_2_SECONDS,
};
const getConstellation2Status = ({ constellationCount }: Combatant): EnemyStatus | undefined =>
  constellationCount >= CONSTELLATION_2 ? CONSTELLATION_2_STATUS : undefined;
// Constellation 4, Hummingbird's Feather: in the blessing each Loop Shot restores 5 Energy, once every 2.8 seconds, and
// The Ajaw's Dragon Breath deals 70% more DMG, as the table's paramList 5, 2.8 and 0.7 give
const CONSTELLATION_4_ENERGY = 5;
const CONSTELLATION_4_ENERGY_SECONDS = 2.8;
const CONSTELLATION_4_ENERGY_STATUS_ID = "kinich-constellation-4-energy";
const CONSTELLATION_4_DAMAGE_BONUS = 0.7;
// A Loop Shot's start, which the blessing's two Loop Shots both share, with Constellation 4's energy on top
const startLoopShot = (context: KitContext): void => {
  gainLoopShotPoints(context);
  const { activeCombatant: combatant, kitEffectState, party } = context;
  if (
    combatant.constellationCount >= CONSTELLATION_4 &&
    startKitCooldown(
      kitEffectState,
      combatant.characterId,
      CONSTELLATION_4_ENERGY_STATUS_ID,
      CONSTELLATION_4_ENERGY_SECONDS,
    )
  )
    gainPartyMemberEnergy(party, combatant, CONSTELLATION_4_ENERGY);
};

export const KINICH_CHARACTER_ID = 10_000_101;
// Kinich's behaviour: the burst calls the Ajaw as it is cast, a summon at the body whose lasers' intervals are drawn
// From the world's seeded random source then, as gcsim draws each as the laser before it fires. Its schedule is counted
// In frames, as gcsim counts it. His skill's press enters the Nightsoul Blessing with no points, which gain two a
// Second up to twenty while it lasts, and his Loop Shots replace his normal attacks in it, each gaining three points as
// It starts. The press also places the blind spot on the enemy it turns to, which Kinich standing in gives four
// Points to.
// Not built: the press inside the blessing, the Scalespiker Cannon, which spends the points and deals the blessing's
// Hits, and waits on the cooldown bypass and the points gate. Constellation 1 needs Movement SPD after a mid-air swing,
// Which no attribute carries, and Cannon CRIT DMG. Constellation 2's Dendro RES cut is attached to his skill's hits,
// Which the record does not give, so it reaches no enemy yet, and its first Scalespiker shot after the blessing is not
// Built. Constellation 4's Loop Shot energy and burst DMG are built, and its Scalespiker energy is not.
// Constellation 6's Bounce hit waits on the Scalespiker Cannon, which is not built
export const createKinichKitBehaviour = ({
  kit,
  readFramesList,
  readHitFields,
  readStance,
}: KitRecordReader): KitBehaviour => {
  const dragonBreathFields = readHitFields("dragonBreath", []);
  const dragonBreathIntervalFramesList = readFramesList("dragonBreathInterval");
  // The Ajaw's lasers, the first at the record's hitmark and each after it by the interval drawn for it
  const createDragonBreathHits = (random: () => number): KitHit[] => {
    let intervalFrames = 0;
    return Array.from({ length: DRAGON_BREATH_COUNT }, (_value, index) => {
      if (index > 0) intervalFrames += takeRandom(dragonBreathIntervalFramesList, random);
      const hitmarkSeconds = dragonBreathFields.hitmarkSeconds + toKitSeconds(intervalFrames);
      return { ...dragonBreathFields, hitmarkSeconds };
    });
  };
  // The blessing's two Loop Shots, which take the place of his normal attacks while it lasts
  const blessingStance = readStance("blessing", {
    normalAttacks: [{ onStart: startLoopShot }, { onStart: startLoopShot }],
  });
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState, random }) => {
        castKitSummon(kitEffectState, body, combatant, createDragonBreathHits(random), {
          attackTag: AttackTag.ElementalBurst,
        });
      },
    },
    getStrikeDamageBonus: ({ attackTag, combatant }) =>
      combatant.constellationCount >= CONSTELLATION_4 && attackTag === AttackTag.ElementalBurst
        ? CONSTELLATION_4_DAMAGE_BONUS
        : 0,
    skill: {
      hits: kit.elementalSkill.hits.map(() => ({ enemyStatus: getConstellation2Status })),
      // In the blessing the press is the Scalespiker Cannon, not built, so it does nothing there
      onStart: (context, target) => {
        const { activeCombatant: combatant, kitEffectState } = context;
        if (checkHasKitStatus(kitEffectState.effects, combatant.characterId, NIGHTSOUL_BLESSING_STATUS_ID)) return;
        enterKitNightsoulBlessing(kitEffectState, combatant.characterId, {
          nightsoulRate: { maximum: NIGHTSOUL_MAXIMUM, perSecond: NIGHTSOUL_POINTS_PER_SECOND },
          points: 0,
          secondsRemaining: NIGHTSOUL_BLESSING_SECONDS,
        });
        enterKitStance(kitEffectState, combatant, blessingStance, NIGHTSOUL_BLESSING_SECONDS, { isEndedOnSwap: true });
        if (target) castBlindSpot(context, target);
      },
    },
  };
};
