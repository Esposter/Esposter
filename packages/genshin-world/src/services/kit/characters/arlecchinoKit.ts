import type { EnemyStatus } from "#src/models/enemy/EnemyStatus";
import type { AttackArea } from "#src/models/kit/AttackArea";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitHitbox } from "#src/models/kit/KitHitbox";

import { Attribute } from "#src/models/character/Attribute";
import { Element } from "#src/models/shared/Element";
import { checkIsConstellation6Strike } from "#src/services/kit/characters/arlecchino/checkIsConstellation6Strike";
import { CONSTELLATION_6_STATUS_ID } from "#src/services/kit/characters/arlecchino/constants";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { CONSTELLATION_2, CONSTELLATION_4, CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { queueKitPassiveHit } from "#src/services/kit/queueKitPassiveHit";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// The Balemoon Alone May Know, her utility passive, gives 40% Pyro DMG Bonus in combat, from no ascension, as
// Gcsim v2.47.2 (MIT) arlecchino/asc.go's passive() gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/arlecchino/asc.go
const PYRO_DAMAGE_BONUS = 0.4;
// Balemoon Rising resets her skill's cooldown 107 frames after it starts, as gcsim v2.47.2 (MIT) arlecchino/burst.go
// Queues ResetActionCooldown(action.ActionSkill) at that frame
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/arlecchino/burst.go
const BURST_SKILL_RESET_FRAMES = 107;
const CONSTELLATION_6_CRITICAL_RATE = 0.1;
const CONSTELLATION_6_CRITICAL_DAMAGE = 0.7;
const CONSTELLATION_6_SECONDS = 20;
const CONSTELLATION_6_COOLDOWN_SECONDS = 15;
const CONSTELLATION_6_COOLDOWN_ID = "arlecchino-constellation-6-cooldown";
// Blood-Debt Directive: the cleave's final hit marks each enemy it strikes for 30 seconds, at level 2 from
// Constellation 2 on Ascension 1 or above and at level 1 below it. The burst absorbs the marks in its area 22 frames
// On. gcsim (MIT, v2.47.2) arlecchino/skill.go and burst.go give both
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/arlecchino/skill.go
const BLOOD_DEBT_DIRECTIVE_SECONDS = 30;
const BLOOD_DEBT_DIRECTIVE_LEVEL_1_STATUS_ID = "arlecchino-blood-debt-directive-1";
const BLOOD_DEBT_DIRECTIVE_LEVEL_2_STATUS_ID = "arlecchino-blood-debt-directive-2";
const BLOOD_DEBT_DIRECTIVE_STATUS_IDS: ReadonlySet<string> = new Set([
  BLOOD_DEBT_DIRECTIVE_LEVEL_1_STATUS_ID,
  BLOOD_DEBT_DIRECTIVE_LEVEL_2_STATUS_ID,
]);
const LEVEL_2_DIRECTIVE_ASCENSION = 1;
const BURST_ABSORB_FRAMES = 22;
// The circle the burst absorbs in: 6.5 metres about the point three metres ahead of her, as gcsim's absorbDirectives
const BURST_ABSORB_AREA: AttackArea = { angle: 2 * Math.PI, forward: 3, height: 2, radius: 6.5 };
// Constellation 2, Balemoon Bloodfire: a level 2 directive's absorb sets off a Pyro hit of 900% on a circle of 6.5
// Metres about the primary target, once every 10 seconds, as gcsim v2.47.2 (MIT) arlecchino/cons.go's c2OnAbsorbDue
const CONSTELLATION_2_ICD_ID = "arlecchino-constellation-2-icd";
const CONSTELLATION_2_ICD_SECONDS = 10;
const BALEMOON_BLOODFIRE_MULTIPLIER = 9;
const BALEMOON_BLOODFIRE_HITMARK_FRAMES = 50;
const BALEMOON_BLOODFIRE_HITBOX: KitHitbox = { offset: { x: 0, z: 0 }, shape: { kind: "circle", radius: 6.5 } };
// Constellation 4: an absorb gives 15 Energy and cuts the burst's cooldown by 2 seconds, once every 10 seconds, as
// Gcsim's c4OnAbsorb does
const CONSTELLATION_4_ICD_ID = "arlecchino-constellation-4-icd";
const CONSTELLATION_4_ICD_SECONDS = 10;
const CONSTELLATION_4_ENERGY = 15;
const CONSTELLATION_4_BURST_CUT_SECONDS = 2;
export const ARLECCHINO_CHARACTER_ID = 10_000_096;
// Arlecchino's behaviour: her passive, Balemoon Rising's reset of her skill's cooldown, Constellation 6's CRIT on her
// Normal attacks and Balemoon Rising for 20 seconds after All Is Ash, and the Blood-Debt Directives, which the cleave
// Marks and the burst absorbs, where Constellations 2 and 4 answer the absorb. Her six strikes, charged attack,
// Plunges, All Is Ash's spike and Cleave are her record's alone. Not built: the Bond of Life's Pyro variant of each
// Strike, the Directives' two Pyro ticks, and the HP debt an absorb adds, since the framework holds no HP-debt state
// For a kit to read or change. Her Ascension 1 passive waits on that hook too, and so does the Masque of the Red Death
// Of Constellation 1, whose state reads the Bond of Life an absorb gives. Her Ascension 4 passive's RES, which gcsim
// Does not model at v2.47.2, is not built. Constellation 6's added DMG to Balemoon Rising needs Bond of Life's
// Percentage, which the kit does not hold
// The directive a cleave's hit marks each enemy with: level 2 from Constellation 2 on Ascension 1, level 1 below that
const getBloodDebtDirectiveStatus = (combatant: Combatant): EnemyStatus => ({
  damageTakenBonus: 0,
  id:
    combatant.constellationCount >= CONSTELLATION_2 && combatant.ascension >= LEVEL_2_DIRECTIVE_ASCENSION
      ? BLOOD_DEBT_DIRECTIVE_LEVEL_2_STATUS_ID
      : BLOOD_DEBT_DIRECTIVE_LEVEL_1_STATUS_ID,
  secondsRemaining: BLOOD_DEBT_DIRECTIVE_SECONDS,
});
// Balemoon Bloodfire, the hit Constellation 2 queues on the primary target, Pyro at one unit of gauge
const createBalemoonBloodfireHit = (): KitHit => ({
  element: Element.Pyro,
  gauge: 1,
  hitArea: BURST_ABSORB_AREA,
  hitmarkSeconds: toKitSeconds(BALEMOON_BLOODFIRE_HITMARK_FRAMES),
  poiseDamage: 0,
  talentMultiplier: BALEMOON_BLOODFIRE_MULTIPLIER,
  targetIndex: 0,
});
// Absorbs the directives in the burst's area, each enemy's once. Constellation 4's Energy and burst cut, and
// Constellation 2's hit, each run on their own cooldown
const absorbBloodDebtDirectives = (context: KitContext, combatant: Combatant): void => {
  const { body, enemyMap, kitEffectState, party } = context;
  for (const enemy of enemyMap.values()) {
    if (!checkIsInAttackArea(BURST_ABSORB_AREA, body, enemy)) continue;
    const directives = enemy.statuses.filter(({ id }) => BLOOD_DEBT_DIRECTIVE_STATUS_IDS.has(id));
    if (directives.length === 0) continue;
    enemy.statuses = enemy.statuses.filter(({ id }) => !BLOOD_DEBT_DIRECTIVE_STATUS_IDS.has(id));
    if (
      combatant.constellationCount >= CONSTELLATION_4 &&
      startKitCooldown(kitEffectState, combatant.characterId, CONSTELLATION_4_ICD_ID, CONSTELLATION_4_ICD_SECONDS)
    ) {
      const member = getPartyMember(party, combatant.characterId);
      member.burstCooldownSeconds = Math.max(0, member.burstCooldownSeconds - CONSTELLATION_4_BURST_CUT_SECONDS);
      gainPartyMemberEnergy(party, combatant, CONSTELLATION_4_ENERGY);
    }
    const isLevel2 = directives.some(({ id }) => id === BLOOD_DEBT_DIRECTIVE_LEVEL_2_STATUS_ID);
    if (
      isLevel2 &&
      combatant.constellationCount >= CONSTELLATION_2 &&
      combatant.ascension >= LEVEL_2_DIRECTIVE_ASCENSION &&
      startKitCooldown(kitEffectState, combatant.characterId, CONSTELLATION_2_ICD_ID, CONSTELLATION_2_ICD_SECONDS)
    )
      queueKitPassiveHit(
        context,
        combatant,
        createBalemoonBloodfireHit(),
        context.primaryTarget ?? enemy,
        BALEMOON_BLOODFIRE_HITBOX,
      );
  }
};
export const createArlecchinoKitBehaviour = (): KitBehaviour => ({
  burst: {
    onStart: ({ activeCombatant: combatant, kitEffectState }) => {
      scheduleKitTask(kitEffectState, combatant.characterId, toKitSeconds(BURST_ABSORB_FRAMES), (tick) => {
        absorbBloodDebtDirectives(tick, combatant);
      });
      scheduleKitTask(kitEffectState, combatant.characterId, toKitSeconds(BURST_SKILL_RESET_FRAMES), ({ party }) => {
        getPartyMember(party, combatant.characterId).skillCooldownSeconds = 0;
      });
    },
  },
  getPassiveBonuses: () => [{ amount: PYRO_DAMAGE_BONUS, attribute: Attribute.PyroDamageBonus }],
  getStrikeCriticalDamageBonus: (strike, _enemy, _party, effects) =>
    checkIsConstellation6Strike(strike, effects) ? CONSTELLATION_6_CRITICAL_DAMAGE : 0,
  getStrikeCriticalRateBonus: (strike, _enemy, _party, effects) =>
    checkIsConstellation6Strike(strike, effects) ? CONSTELLATION_6_CRITICAL_RATE : 0,
  skill: {
    // The cleave is her record's second hit, and its strike marks each enemy it reaches with a directive
    hits: [{}, { enemyStatus: getBloodDebtDirectiveStatus }],
    onStart: ({ activeCombatant: combatant, kitEffectState }) => {
      // Constellation 6, From This Day On, We Shall Delight in New Life Together: for 20 seconds after All Is Ash, her
      // Normal attacks and Balemoon Rising gain 10% CRIT Rate and 70% CRIT DMG, once every 15 seconds, as
      // The dump's paramList values 0.1, 0.7, 20 and 15 give and gcsim v2.47.2 (MIT) arlecchino/cons.go's c6skill does
      // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/arlecchino/cons.go
      if (
        combatant.constellationCount >= CONSTELLATION_6 &&
        startKitCooldown(
          kitEffectState,
          combatant.characterId,
          CONSTELLATION_6_COOLDOWN_ID,
          CONSTELLATION_6_COOLDOWN_SECONDS,
        )
      )
        addKitStatus(kitEffectState, combatant.characterId, {
          id: CONSTELLATION_6_STATUS_ID,
          secondsRemaining: CONSTELLATION_6_SECONDS,
        });
    },
  },
});
