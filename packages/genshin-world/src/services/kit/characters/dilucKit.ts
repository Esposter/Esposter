import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import { addSearingEmberStack } from "#src/services/kit/characters/diluc/addSearingEmberStack";
import { checkIsConstellation6Buffed } from "#src/services/kit/characters/diluc/checkIsConstellation6Buffed";
import { CONSTELLATION_6_BONUS } from "#src/services/kit/characters/diluc/constants";
import { createNormalAttackStart } from "#src/services/kit/characters/diluc/createNormalAttackStart";
import { createSearingOnslaughtPress } from "#src/services/kit/characters/diluc/createSearingOnslaughtPress";
import { getConstellation4DamageBonus } from "#src/services/kit/characters/diluc/getConstellation4DamageBonus";
import { checkIsStrikeOn } from "#src/services/kit/checkIsStrikeOn";
import { CONSTELLATION_1, CONSTELLATION_2, CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitEffect } from "#src/services/kit/effects/addKitEffect";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { takeOne } from "@esposter/shared";

// Dawn's infusion lasts 8 seconds, and A4 extends it by 4 seconds and gives a 20% Pyro damage bonus for as long
// Wiki: the Dawn infusion's duration and A4's extension and damage bonus, as gcsim v2.47.2 (MIT) diluc/burst.go gives
// Them https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/burst.go
const DILUC_INFUSION_SECONDS = 8;
const DILUC_A4_EXTRA_INFUSION_SECONDS = 4;
const DILUC_A4_PYRO_DAMAGE_BONUS = 0.2;
const DILUC_RELENTLESS_ASCENSION = 1;
const DILUC_RELENTLESS_STAMINA_MULTIPLIER = 0.5;
// Measured: gcsim v2.47.2 (MIT) diluc/burst.go, the phoenix spawns a metre ahead of the body and moves 14 metres a
// Second, striking eight times from its launch, and exploding 1.7 seconds after its launch, 24.8 metres on
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/burst.go
const DAWN_SPAWN_METRES = 1;
const DAWN_METRES_PER_SECOND = 14;
const DAWN_TICK_COUNT = 8;
const DAWN_EXPLOSION_SECONDS = 1.7;

export const DILUC_CHARACTER_ID = 10_000_016;
const CONSTELLATION_1_DAMAGE_BONUS = 0.15;
const CONSTELLATION_1_HEALTH_SHARE = 0.5;

const CONSTELLATION_2_INTERVAL_SECONDS = 1.5;
const CONSTELLATION_2_INTERVAL_STATUS_ID = "diluc-constellation-2-interval";
// Diluc's behaviour: Dawn infuses his attacks with Pyro, lengthened and joined by a Pyro DMG Bonus from Ascension 4,
// And launches its phoenix at the slash, a summon a metre ahead of him that travels forward, strikes on each of its
// Ticks and explodes at the end of its path
// Constellation 4, Flowing Flame: 2s after a Searing Onslaught press, the next press in the combo deals 40% more DMG,
// For 2s. Wiki: the Flowing Flame constellation's text, as gcsim v2.47.2 (MIT) diluc/cons.go models it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/cons.go
// Constellation 6, Flaming Sword, Nemesis of the Dark: after a Searing Onslaught press, the next two normal attacks
// Within six seconds deal 30% more DMG and attack 30% faster. Wiki: the constellation's text, as gcsim v2.47.2 (MIT)
// "diluc/cons.go" models it, its counter reset by each press and its buffs ending after six seconds
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/cons.go
export const createDilucKitBehaviour = ({
  kit,
  readArea,
  readHitFields,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  // The phoenix launches as the slash lands
  const launchSeconds = takeOne(kit.elementalBurst.hits).hitmarkSeconds;
  const dawnPhoenixFields = readHitFields("dawnPhoenixHit", ["hitArea", "hitmarkSeconds", "talentMultiplier"]);
  const dawnTickArea = readArea("dawnTick");
  const dawnTickIntervalSeconds = readSeconds("dawnTickInterval");
  const dawnTickMultiplier = readParameter("dawnTickMultiplier");
  const dawnPhoenixTicks = Array.from({ length: DAWN_TICK_COUNT }, (_value, index): KitHit => ({
    ...dawnPhoenixFields,
    hitArea: dawnTickArea,
    hitmarkSeconds: launchSeconds + dawnTickIntervalSeconds * (index + 1),
    talentMultiplier: dawnTickMultiplier,
  }));
  const dawnPhoenixExplosion: KitHit = {
    ...dawnPhoenixFields,
    hitArea: readArea("dawnExplosion"),
    hitmarkSeconds: launchSeconds + DAWN_EXPLOSION_SECONDS,
    talentMultiplier: readParameter("dawnExplosionMultiplier"),
  };
  return {
    burst: {
      onStart: ({ activeCombatant: combatant, body: { facing, height, position }, kitEffectState }) => {
        const hasA4 = combatant.ascension >= 4;
        const secondsRemaining = DILUC_INFUSION_SECONDS + (hasA4 ? DILUC_A4_EXTRA_INFUSION_SECONDS : 0);
        addKitEffect(kitEffectState, {
          characterId: combatant.characterId,
          element: Element.Pyro,
          kind: KitEffectKind.Infusion,
          secondsRemaining,
        });
        if (hasA4)
          buffKitMember(kitEffectState, combatant.characterId, {
            amount: DILUC_A4_PYRO_DAMAGE_BONUS,
            attribute: Attribute.PyroDamageBonus,
            secondsRemaining,
          });
        castKitSummon(
          kitEffectState,
          {
            facing,
            height,
            position: {
              x: position.x - Math.sin(facing) * DAWN_SPAWN_METRES,
              z: position.z - Math.cos(facing) * DAWN_SPAWN_METRES,
            },
          },
          combatant,
          [...dawnPhoenixTicks, dawnPhoenixExplosion],
          {
            attackTag: AttackTag.ElementalBurst,
            travel: { metresPerSecond: DAWN_METRES_PER_SECOND, startSeconds: launchSeconds },
          },
        );
      },
    },
    // Relentless, from Ascension 1: his charged attacks cost half their stamina
    // Its +3s duration clause is not built, since the talent text does not name what that duration is
    getChargedAttackStaminaMultiplier: ({ activeCombatant }) =>
      activeCombatant.ascension >= DILUC_RELENTLESS_ASCENSION ? DILUC_RELENTLESS_STAMINA_MULTIPLIER : 1,
    getNormalAttackSpeedBonus: ({ activeCombatant, kitEffectState }) =>
      activeCombatant.constellationCount >= CONSTELLATION_6 &&
      checkIsConstellation6Buffed(activeCombatant.characterId, kitEffectState.effects)
        ? CONSTELLATION_6_BONUS
        : 0,
    // Constellation 1, Conviction: Diluc's strikes deal 15% more DMG to an enemy whose HP is above half, as the wiki's
    // Constellation page gives it
    getStrikeDamageBonus: (strike, enemy, _party, effects) =>
      (strike.combatant.constellationCount >= CONSTELLATION_1 &&
      enemy.health > enemy.maxHealth * CONSTELLATION_1_HEALTH_SHARE
        ? CONSTELLATION_1_DAMAGE_BONUS
        : 0) +
      getConstellation4DamageBonus(strike, effects) +
      (strike.combatant.constellationCount >= CONSTELLATION_6 &&
      strike.attackTag === AttackTag.NormalAttack &&
      checkIsConstellation6Buffed(strike.combatant.characterId, effects)
        ? CONSTELLATION_6_BONUS
        : 0),
    // Constellation 6: a Searing Onslaught press does not interrupt the normal attack string, as gcsim's diluc Attack
    // Restores the counter its last normal attack saved when a normal attack starts from the skill's state
    // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/diluc/attack.go
    keepsNormalAttackCombo: ({ activeCombatant }, action) =>
      activeCombatant.constellationCount >= CONSTELLATION_6 &&
      (action === kit.elementalSkill || kit.elementalSkillChain?.followUps.includes(action) === true),
    normalAttacks: kit.normalAttacks.map((action) => ({ onStart: createNormalAttackStart(action.seconds) })),
    // Searing Ember: a hit on Diluc takes a stack once the interval after the last one has run out. A hit is one that
    // Costs him HP, or that a shield takes whole or in part, which names him as the member struck. A kit of the team
    // That names its source for the HP loss, such as Furina's skill, is not a hit
    onKitEvent: (event, { kitEffectState }, combatant) => {
      if (combatant.constellationCount < CONSTELLATION_2) return;
      const { characterId } = combatant;
      if (!checkIsStrikeOn(event, characterId)) return;
      if (checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_2_INTERVAL_STATUS_ID)) return;
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_2_INTERVAL_STATUS_ID,
        secondsRemaining: CONSTELLATION_2_INTERVAL_SECONDS,
      });
      addSearingEmberStack(kitEffectState, characterId);
    },
    skill: { onStart: createSearingOnslaughtPress(false) },
    skillChain: kit.elementalSkillChain?.followUps.map(() => ({ onStart: createSearingOnslaughtPress(true) })),
  };
};
