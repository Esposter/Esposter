import type { Combatant } from "#src/models/kit/Combatant";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitBody } from "#src/models/kit/KitBody";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { Attribute } from "#src/models/character/Attribute";
import { AttackTag } from "#src/models/combat/AttackTag";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  LINGER_SECONDS,
} from "#src/services/kit/constants";
import { createConstellationSkillChargeBonus } from "#src/services/kit/createConstellationSkillChargeBonus";
import { createKitBody } from "#src/services/kit/createKitBody";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { castKitField } from "#src/services/kit/effects/castKitField";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { gainKitResource } from "#src/services/kit/effects/gainKitResource";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";

// Provisional: Depth-Clarion Dice waves an Exquisite Throw each second, its first a second after the burst's hit, as
// Gcsim's ticker starts from the hit's status
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yelan/burst.go
const EXQUISITE_THROW_WAVE_SECONDS = 1;
const DEPTH_CLARION_DICE_ID = "yelan-depth-clarion";
// Breakthrough Barb: each Lingering Lifeline strike on an enemy rolls for it at 34%, and a standing Barb is held as one
// Resource up to one, as gcsim's skill callback sets the breakthrough state, which her fully charged arrow spends
const BREAKTHROUGH_BARB_CHANCE = 0.34;
const BREAKTHROUGH_BARB_ID = "yelan-breakthrough-barb";
const ASCENSION_1_HEALTH_PERCENT_PER_ELEMENT = 0.06;
const ASCENSION_1_FULL_ELEMENT_COUNT = 4;
const ASCENSION_1_FULL_HEALTH_PERCENT = 0.3;
const ASCENSION_4_STATUS_ID = "yelan-ascension-4";
const ASCENSION_4_SECONDS = 15;
const ASCENSION_4_BASE_DAMAGE_BONUS = 0.01;
const ASCENSION_4_DAMAGE_BONUS_PER_SECOND = 0.035;
const ASCENSION_4_MAX_DAMAGE_BONUS = 0.5;

export const YELAN_CHARACTER_ID = 10_000_060;

const CONSTELLATION_2_HEALTH_SHARE = 0.14;
const CONSTELLATION_2_HITMARK_SECONDS = toKitSeconds(17);
const CONSTELLATION_2_INTERVAL_SECONDS = 1.8;
const CONSTELLATION_2_INTERVAL_ID = "yelan-constellation-2-interval";
const CONSTELLATION_2_RADIUS = 0.5;
// Yelan's behaviour: Depth-Clarion Dice sets its field as it is cast, which waves an Exquisite Throw each second from a
// Second after its hit for its seconds, and each Lingering Lifeline hit throws one more while the field stands.
// Her Breakthrough Barb's own hit and Constellations 4 and 6 are not built. Her Ascension 1 passive is built from
// The team's Elemental Types, and her Ascension 4 Passive from the burst's hit
// Constellation 1's charge and Constellation 2's hit on the primary enemy are built
// Constellation 4 needs the marked opponents on Lifeline's explosion, which the kit does not build
// Constellation 6 needs the Mastermind state after Depth-Clarion Dice, which the kit does not build
export const createYelanKitBehaviour = ({ kit, readHits, readParameter }: KitRecordReader): KitBehaviour => {
  const burstHitmarkSeconds = takeOne(kit.elementalBurst.hits).hitmarkSeconds;
  const depthClarionDiceSeconds = readParameter("depthClarionDiceSeconds");
  const exquisiteThrows = readHits("exquisiteThrow");
  // Constellation 2's hit is one throw's hit, with its own share of Max HP and radius round the primary enemy
  const exquisiteThrow = takeOne(exquisiteThrows, 0);
  const constellation2Throw: KitHit = {
    ...exquisiteThrow,
    hitArea: { ...exquisiteThrow.hitArea, radius: CONSTELLATION_2_RADIUS },
    hitmarkSeconds: CONSTELLATION_2_HITMARK_SECONDS,
    talentMultiplier: CONSTELLATION_2_HEALTH_SHARE,
  };
  // A volley of Exquisite Throws from a body, which from Constellation 2 adds the hit on the primary enemy once its
  // Interval lapses
  const castExquisiteThrowVolley = (context: KitContext, body: KitBody, combatant: Combatant): void => {
    const { kitEffectState, primaryTarget } = context;
    castKitSummon(kitEffectState, body, combatant, exquisiteThrows, { attackTag: AttackTag.ElementalBurst });
    // Constellation 2, as gcsim (MIT) yelan/burst.go gives it: each Exquisite Throw volley adds a hit of 14% of her Max
    // HP on the primary enemy, 17 frames after the volley and at most once each 1.8 seconds
    // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yelan/burst.go
    if (
      combatant.constellationCount < CONSTELLATION_2 ||
      !primaryTarget ||
      checkIsKitStatusActive(kitEffectState.effects, combatant.characterId, CONSTELLATION_2_INTERVAL_ID)
    )
      return;
    addKitStatus(kitEffectState, combatant.characterId, {
      id: CONSTELLATION_2_INTERVAL_ID,
      secondsRemaining: CONSTELLATION_2_INTERVAL_SECONDS,
    });
    castKitSummon(kitEffectState, createKitBody(primaryTarget.position), combatant, [constellation2Throw], {
      attackTag: AttackTag.ElementalBurst,
    });
  };
  return {
    // The burst's field waves its throws from where Yelan cast it, and it rings the body wherever it moves, as the
    // Field's ticks do not depend on where the body stands
    burst: {
      onStart: ({ activeCombatant: combatant, body, kitEffectState }) => {
        const { facing, height, position } = body;
        castKitField(kitEffectState, combatant.characterId, position, {
          id: DEPTH_CLARION_DICE_ID,
          nextTickSeconds: burstHitmarkSeconds + EXQUISITE_THROW_WAVE_SECONDS,
          onTick: (tickContext) => {
            castExquisiteThrowVolley(tickContext, { facing, height, position }, combatant);
          },
          secondsRemaining: burstHitmarkSeconds + depthClarionDiceSeconds + LINGER_SECONDS,
          tickIntervalSeconds: EXQUISITE_THROW_WAVE_SECONDS,
        });
        // Ascension 4: from the burst's hit, the active character deals 1% more DMG, rising 3.5% each whole second up
        // To 50%, for 15 seconds, as gcsim v2.47.2 (MIT) yelan/asc.go gives it, starting its status at the hitmark
        // As burst.go does.
        // A recast of the burst restarts the status, which dispels the earlier one as the description gives it
        // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yelan/asc.go
        if (combatant.ascension >= ASCENSION_4)
          scheduleKitTask(
            kitEffectState,
            combatant.characterId,
            burstHitmarkSeconds,
            ({ kitEffectState: tickKitEffectState }) => {
              addKitStatus(tickKitEffectState, combatant.characterId, {
                id: ASCENSION_4_STATUS_ID,
                secondsRemaining: ASCENSION_4_SECONDS,
              });
            },
          );
      },
    },
    // Ascension 1's Max HP bonus, read from the team's Elemental Types, herself included, as the pricing adds it
    getPassiveBonuses: (combatant, _healthShare, deployedCombatants) => {
      // Ascension 1: her Max HP rises 6% for each Elemental Type the team holds, herself included, and 30% with four,
      // As Gcsim (MIT) yelan/asc.go gives it. Its comment reads 6%, 12%, 18% and 30% for one to four types, so four is
      // Not 24%
      // https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yelan/asc.go
      if (combatant.ascension < ASCENSION_1) return [];
      const elementTypeCount = new Set(
        deployedCombatants.flatMap(({ element }) => (element === undefined ? [] : [element])),
      ).size;
      const amount =
        elementTypeCount >= ASCENSION_1_FULL_ELEMENT_COUNT
          ? ASCENSION_1_FULL_HEALTH_PERCENT
          : elementTypeCount * ASCENSION_1_HEALTH_PERCENT_PER_ELEMENT;
      return [{ amount, attribute: Attribute.HealthPercent }];
    },
    // Enter the Plotters, from Constellation 1: Lingering Lifeline gains one more charge
    getSkillChargeBonus: createConstellationSkillChargeBonus(CONSTELLATION_1),
    // Ascension 4's damage bonus goes to the active character, so a swap moves it on the next step. Its amount is set
    // By the whole seconds the status has run, which its remaining seconds count down
    onStep: ({ activeCombatant, kitEffectState }, combatant) => {
      const status = findKitStatus(kitEffectState.effects, combatant.characterId, ASCENSION_4_STATUS_ID);
      if (!status) return;
      const elapsedSeconds = ASCENSION_4_SECONDS - status.secondsRemaining;
      buffKitMember(kitEffectState, activeCombatant.characterId, {
        amount: Math.min(
          ASCENSION_4_MAX_DAMAGE_BONUS,
          ASCENSION_4_BASE_DAMAGE_BONUS + ASCENSION_4_DAMAGE_BONUS_PER_SECOND * Math.floor(elapsedSeconds),
        ),
        attribute: Attribute.AllDamageBonus,
        isEndedOnSwap: true,
        secondsRemaining: status.secondsRemaining,
        source: ASCENSION_4_STATUS_ID,
      });
    },
    // A Lingering Lifeline hit throws an Exquisite Throw from her body while the burst's field stands, as gcsim's
    // Marked hit does while its burst status holds
    skill: {
      hits: [
        {
          onStrike: (context, { body, combatant }) => {
            const { kitEffectState, random } = context;
            if (random() < BREAKTHROUGH_BARB_CHANCE)
              gainKitResource(kitEffectState, combatant.characterId, BREAKTHROUGH_BARB_ID, 1, 1);
            if (
              !kitEffectState.effects.some(
                (effect) => effect.kind === KitEffectKind.Field && effect.id === DEPTH_CLARION_DICE_ID,
              )
            )
              return;
            castExquisiteThrowVolley(context, body, combatant);
          },
        },
      ],
    },
  };
};
