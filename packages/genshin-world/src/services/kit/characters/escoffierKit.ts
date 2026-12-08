import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import { getAscension4Status } from "#src/services/kit/characters/escoffier/getAscension4Status";
import { getConstellation1CriticalDamage } from "#src/services/kit/characters/escoffier/getConstellation1CriticalDamage";
import { startConstellation1 } from "#src/services/kit/characters/escoffier/startConstellation1";
import { CONSTELLATION_4 } from "#src/services/kit/constants";
import { copyKitBody } from "#src/services/kit/copyKitBody";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { getBuffedAttack } from "#src/services/kit/effects/getBuffedAttack";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";

// Low-Temperature Cooking's Surging Blade lands only while the Aligned interval is not running, as gcsim v2.47.2 (MIT)
// "escoffier/skill.go" checks it, and starts it, in the task it queues at the blade's 83rd frame, its cooldown starting
// 22 frames after the press there, which the framework does not hold. Arkhe's application is a TODO in gcsim, so it is
// Not applied here
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/escoffier/skill.go
const ALIGNED_HITMARK_FRAMES = 83;
const ALIGNED_INTERVAL_STATUS_ID = "escoffier-aligned-icd";
// Scoring Cuts' heal lands on the active character as a single tick of a field the burst sets going, as gcsim v2.47.2
// (MIT) escoffier/burst.go heals
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/escoffier/burst.go
const BURST_HEAL_FIELD_ID = "escoffier-scoring-cuts-heal";
// Measured: gcsim v2.47.2 (MIT) escoffier/asc.go, Rehab Diet heals the active character nine times for 1.3824 of her
// ATK each tick, and the burst starts it on Ascension 1 or above
const REHAB_DIET_SCALING = 1.3824;
const REHAB_DIET_FIELD_ID = "escoffier-rehab-diet";
const REHAB_DIET_ASCENSION = 1;
// Constellation 4, Secret Rosemary Recipe: Rehab Diet gets six more ticks, and each may add a share of her ATK to its
// Heal on a roll against her CRIT Rate, which restores 2 Energy, seven times to a Rehab Diet, as gcsim (MIT, v2.47.2)
// `escoffier/cons.go` and `asc.go` give them
const CONSTELLATION_4_EXTRA_TICKS = 6;
const CONSTELLATION_4_HEAL_SCALING = 1;
const CONSTELLATION_4_ENERGY = 2;
const CONSTELLATION_4_MAXIMUM_HEALS = 7;

export const ESCOFFIER_CHARACTER_ID = 10_000_112;
// Escoffier's behaviour outside the passives and constellations that wait: Low-Temperature Cooking casts its Frosty
// Parfait ticks and, outside the Aligned interval, its Surging Blade, and Scoring Cuts sets going its heal and, from
// Ascension 1, Rehab Diet and the Cryo and Hydro RES shred of Ascension 4 are built. Her Constellations wait on the
// Hooks the page names Constellation 1 is built: her skill and burst open its 15-second window, and its CRIT DMG
// Reaches each deployed member's Cryo strikes Constellation 2 needs Cooking Mek's Cold Storage Mode, which the skill
// Does not build yet
// Constellation 4 is built: Rehab Diet's six more ticks, and each tick's roll on her CRIT Rate for the extra heal
// And Energy
// Constellation 6 needs Cooking Mek's Cold Storage Mode and the effects it sets, which are not built
export const createEscoffierKitBehaviour = ({
  kit,
  readHit,
  readHits,
  readParameter,
  readSeconds,
}: KitRecordReader): KitBehaviour => {
  const skillTickHits = readHits("frostyParfaitTicks", { enemyStatus: getAscension4Status });
  const surgingBladeHit = readHit("surgingBlade", { enemyStatus: getAscension4Status });
  const alignedIntervalSeconds = readParameter("alignedIntervalSeconds");
  const burstHealFlat = readParameter("scoringCutsFlatHeal");
  const burstHealAttackShare = readParameter("scoringCutsHealAttackShare");
  const burstHealSeconds = readSeconds("burstHeal");
  const burstRadius = takeOne(kit.elementalBurst.hits).hitArea.radius;
  const rehabDietFirstTickSeconds = readSeconds("rehabDietFirstTick");
  const rehabDietIntervalSeconds = readSeconds("rehabDietInterval");
  const rehabDietLastTickSeconds = readSeconds("rehabDietLastTick");
  // The extra heals Constellation 4 has given the Rehab Diet that is running, which the burst starts from none
  let constellation4Heals = 0;
  // A Rehab Diet tick's share of ATK added by Constellation 4: while heals are left, a roll against the caster's CRIT
  // Rate adds one share and restores her Energy, as gcsim's c4ExtraHeal rolls it
  const rollConstellation4Heal = (tick: KitContext, combatant: Combatant): number => {
    if (combatant.constellationCount < CONSTELLATION_4 || constellation4Heals >= CONSTELLATION_4_MAXIMUM_HEALS)
      return 0;
    const criticalRate = getBuffedCombatant(
      combatant,
      tick.kitEffectState.effects,
      tick.party,
      tick.characterIdCombatantMap,
    ).attributes.attributeTotalMap[Attribute.CriticalRate];
    if (tick.random() > criticalRate) return 0;
    constellation4Heals++;
    gainPartyMemberEnergy(tick.party, combatant, CONSTELLATION_4_ENERGY);
    return CONSTELLATION_4_HEAL_SCALING;
  };
  return {
    burst: {
      hits: [{ enemyStatus: getAscension4Status }],
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        startConstellation1(combatant, kitEffectState);
        // Scoring Cuts' heal is one tick of a field, which heals the active character from the caster's ATK as it then
        // Stands with the buffs on her, a flat amount and a share of it
        castKitField(kitEffectState, combatant.characterId, body.position, {
          id: BURST_HEAL_FIELD_ID,
          nextTickSeconds: burstHealSeconds,
          onTick: (tick) => {
            changeKitMemberHealth(
              tick,
              combatant,
              tick.activeCombatant.characterId,
              burstHealFlat + burstHealAttackShare * getBuffedAttack(combatant, tick),
            );
          },
          radius: burstRadius,
          secondsRemaining: burstHealSeconds + 0.5,
          // A second past the one tick, so no second tick falls within the field
          tickIntervalSeconds: 1,
        });
        if (combatant.ascension < REHAB_DIET_ASCENSION) return;
        constellation4Heals = 0;
        // Rehab Diet heals the active character from the caster's ATK with the buffs on her at each tick, and from
        // Constellation 4 a tick may add a share of it
        castKitField(kitEffectState, combatant.characterId, body.position, {
          id: REHAB_DIET_FIELD_ID,
          nextTickSeconds: rehabDietFirstTickSeconds,
          onTick: (tick) => {
            changeKitMemberHealth(
              tick,
              combatant,
              tick.activeCombatant.characterId,
              (REHAB_DIET_SCALING + rollConstellation4Heal(tick, combatant)) * getBuffedAttack(combatant, tick),
            );
          },
          radius: burstRadius,
          secondsRemaining:
            rehabDietLastTickSeconds +
            0.5 +
            (combatant.constellationCount >= CONSTELLATION_4
              ? CONSTELLATION_4_EXTRA_TICKS * rehabDietIntervalSeconds
              : 0),
          tickIntervalSeconds: rehabDietIntervalSeconds,
        });
      },
    },
    // Constellation 1 reaches a deployed member's Cryo strike while the window of its member, whose kit this is, is
    // Open
    getPartyStrikeBonus: (member, { combatant, hit }, _enemy, _party, effects) => ({
      criticalDamageBonus: getConstellation1CriticalDamage(member.characterId, combatant, hit, effects),
    }),
    // Constellation 1: a Cryo strike of hers gets 60% CRIT DMG while her window is open, as gcsim's c1 buffs every Cryo
    // Attack
    getStrikeCriticalDamageBonus: ({ combatant, hit }, _enemy, _party, effects) =>
      getConstellation1CriticalDamage(combatant.characterId, combatant, hit, effects),
    skill: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        startConstellation1(combatant, kitEffectState);
        castKitSummon(kitEffectState, body, combatant, skillTickHits, { attackTag: AttackTag.ElementalSkill });
        // The blade is placed where she cast it, and queued at its 83rd frame, which checks the interval and
        // Starts it there. It then lands with no delay of its own, as gcsim's queued attack has zero delays
        // (skill.go lines 69 to 93)
        const bladeBody = copyKitBody(body);
        scheduleKitTask(kitEffectState, combatant.characterId, toKitSeconds(ALIGNED_HITMARK_FRAMES), (tick) => {
          if (
            !startKitCooldown(
              tick.kitEffectState,
              combatant.characterId,
              ALIGNED_INTERVAL_STATUS_ID,
              alignedIntervalSeconds,
            )
          )
            return;
          castKitSummon(tick.kitEffectState, bladeBody, combatant, [{ ...surgingBladeHit, hitmarkSeconds: 0 }], {
            attackTag: AttackTag.ElementalSkill,
          });
        });
      },
    },
  };
};
