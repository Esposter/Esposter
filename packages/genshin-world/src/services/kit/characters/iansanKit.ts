import type { KitBehaviour } from "#src/models/kit/KitBehaviour";

import { Attribute } from "#src/models/character/Attribute";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsAmountReached } from "#src/services/checkIsAmountReached";
import { addExtremeForce } from "#src/services/kit/characters/iansan/addExtremeForce";
import { addPreciseMovement } from "#src/services/kit/characters/iansan/addPreciseMovement";
import {
  CONSTELLATION_2_SOURCE,
  CONSTELLATION_4_GENERATED_ID,
  CONSTELLATION_4_OVERFLOW_ID,
  CONSTELLATION_4_STACKS,
  CONSTELLATION_4_STACKS_ID,
  CONSTELLATION_6_BURST_BONUS_SECONDS,
  IANSAN_WARMING_UP_ID,
  KINETIC_ENERGY_SCALE_ID,
  PRECISE_MOVEMENT_ARMED_ID,
  PRECISE_MOVEMENT_ARMING_COOLDOWN_ID,
  PRECISE_MOVEMENT_ARMING_COOLDOWN_SECONDS,
  PRECISE_MOVEMENT_ATTACK_PERCENT,
  PRECISE_MOVEMENT_ID,
  WARMING_UP_SECONDS,
} from "#src/services/kit/characters/iansan/constants";
import { healWarmingUp } from "#src/services/kit/characters/iansan/healWarmingUp";
import { restoreConstellationFourPoints } from "#src/services/kit/characters/iansan/restoreConstellationFourPoints";
import { restorePreciseMovementPoints } from "#src/services/kit/characters/iansan/restorePreciseMovementPoints";
import { takeKitScaleMovementPoints } from "#src/services/kit/characters/iansan/takeKitScaleMovementPoints";
import {
  ASCENSION_1,
  ASCENSION_4,
  CONSTELLATION_1,
  CONSTELLATION_2,
  CONSTELLATION_4,
  CONSTELLATION_6,
  NIGHTSOUL_BLESSING_STATUS_ID,
} from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkHasKitStatus } from "#src/services/kit/effects/checkHasKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { endKitStatus } from "#src/services/kit/effects/endKitStatus";
import { enterKitNightsoulBlessing } from "#src/services/kit/effects/enterKitNightsoulBlessing";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { generateKitNightsoulPoints } from "#src/services/kit/effects/generateKitNightsoulPoints";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { schedulePeriodicKitTask } from "#src/services/kit/effects/schedulePeriodicKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { gainPartyMemberEnergy } from "#src/services/party/gainPartyMemberEnergy";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

export const IANSAN_CHARACTER_ID = 10_000_110;
// Her Nightsoul points are set to 54 as her blessing is entered, which lasts 16 seconds, as gcsim (MIT) iansan/skill.go
// And Iansan.go set them, and her blessing drains 0.6 points every six frames, six a second (nightsoulPointReduceTask)
const NIGHTSOUL_POINTS = 54;
const NIGHTSOUL_BLESSING_SECONDS = 16;
const NIGHTSOUL_DRAIN_PER_SECOND = 6;
const NIGHTSOUL_RATE = { maximum: NIGHTSOUL_POINTS, perSecond: -NIGHTSOUL_DRAIN_PER_SECOND };
// Her burst's points, as gcsim (MIT) iansan/burst.go gives them: 15 land 40 frames after the press, entering a blessing
// If she is in none, and her restore gives a point a second for the 12 seconds the burst lasts
const BURST_POINTS = 15;
const BURST_POINTS_FRAMES = 40;
const BURST_RESTORE_SECONDS = 12;
const BURST_RESTORE_ID = "iansan-burst-restore";
const CONSTELLATION_1_COOLDOWN_ID = "iansan-constellation-1-cooldown";
const CONSTELLATION_1_COOLDOWN_SECONDS = 18;
const CONSTELLATION_1_ENERGY = 15;
const CONSTELLATION_1_POINTS = 6;
const CONSTELLATION_1_POINTS_ID = "iansan-constellation-1-points";
// Iansan's behaviour: her skill's press enters the Nightsoul Blessing with its points.
// They drain six a second for the 16 seconds it lasts.
// In gcsim the blessing ends when the points fall to 0.2, but the kit ends it when they reach none.
// That is a gap of a thirtieth of a second.
// Her burst's 15 points land 40 frames after the press, and her restore's first tick falls a second after the press.
// That tick runs for 12 seconds while the blessing lasts, as gcsim's restore task does.
// Not built: the burst's party ATK bonus and its conversion of the points into ATK.
// Her restore's share of the field character's movement is logged on the Kinetic Energy Scale her burst starts.
// Its points heal Warming Up too.
// Her strikes and plunges are her record's alone.
// Constellation 1's energy from each 6 Nightsoul points consumed is built.
// Constellation 2's party ATK and the Precise Movement on the burst are built, from Ascension 1.
// Constellation 4's Surging Force and the overflow it reads are built.
// Constellation 6's longer restore and Extreme Force on overflow are built.
// Ascension 1's Precise Movement is built on the Stormflight's strikes, and gives its points on the burst's restore.
// Ascension 4's Warming Up is built: a nearby Nightsoul burst gives it.
// The restore's points heal the active character on it.
// Constellation 2's party ATK, as gcsim (MIT) iansan/cons.go c2Init gives it: every other member gets 30% ATK while
// Precise Movement lasts, and the burst gives Precise Movement too, as c2OnBurst does
// Constellation 4's Surging Force, as gcsim (MIT) iansan/cons.go c4Init and c4Points give it: another member's burst,
// While her restore runs and she is off the field, gives her two stacks once per burst of hers, and each stack adds 4
// Points to a restore tick. Half the overflow of the last tick joins the points too, held as a status for the next tick
// To read
// Constellation 6's Kinetic Energy Scale and Extreme Force, as gcsim (MIT) iansan/cons.go gives them.
// The burst's restore runs 3 seconds longer, and points that overflow her maximum give the active character 25% DMG
// Bonus for 3 seconds
// Ascension 1's Precise Movement, as gcsim (MIT) iansan/asc.go gives it: the Stormflight's first strike on an enemy
// Gives her 20% ATK for 15 seconds. Every strike of the Stormflight lands at its one hitmark, so giving it on each
// Strike is the same as on the first, and a strike restarts the status rather than stacking it
// Ascension 4's Warming Up, as gcsim (MIT) iansan/asc.go gives it: a Nightsoul burst gives Iansan the status for 10
// Seconds, and while it lasts a restore of at least one point heals the active character for 60% of her
// ATK, once every 2.8 seconds. Her ATK is her current one, with her buffs in it
export const createIansanKitBehaviour = (): KitBehaviour => ({
  burst: {
    onStart: ({ activeCombatant, kitEffectState, party }) => {
      const { ascension, characterId, constellationCount } = activeCombatant;
      if (ascension >= ASCENSION_1 && constellationCount >= CONSTELLATION_2)
        addPreciseMovement(kitEffectState, party, characterId, constellationCount);
      endKitStatus(kitEffectState, characterId, CONSTELLATION_4_GENERATED_ID);
      endKitStatus(kitEffectState, characterId, CONSTELLATION_4_STACKS_ID);
      const restoreSeconds =
        BURST_RESTORE_SECONDS + (constellationCount >= CONSTELLATION_6 ? CONSTELLATION_6_BURST_BONUS_SECONDS : 0);
      addKitStatus(kitEffectState, characterId, {
        id: KINETIC_ENERGY_SCALE_ID,
        secondsRemaining: restoreSeconds,
        stacks: 0,
      });
      scheduleKitTask(kitEffectState, characterId, toKitSeconds(BURST_POINTS_FRAMES), (context) => {
        if (checkHasKitStatus(context.kitEffectState.effects, characterId, NIGHTSOUL_BLESSING_STATUS_ID))
          generateKitNightsoulPoints(context, BURST_POINTS, NIGHTSOUL_POINTS, characterId);
        else
          enterKitNightsoulBlessing(context.kitEffectState, characterId, {
            nightsoulRate: NIGHTSOUL_RATE,
            points: BURST_POINTS,
            secondsRemaining: NIGHTSOUL_BLESSING_SECONDS,
          });
      });
      addKitStatus(kitEffectState, characterId, { id: BURST_RESTORE_ID, secondsRemaining: restoreSeconds });
      schedulePeriodicKitTask(
        kitEffectState,
        characterId,
        { firstSeconds: 1, intervalSeconds: 1, untilSeconds: restoreSeconds },
        (context) => {
          // The restore stops once the blessing it lands in exits, which ends its status, as gcsim's does with burstSrc
          if (!checkIsKitStatusActive(context.kitEffectState.effects, characterId, BURST_RESTORE_ID)) return;
          const points =
            restorePreciseMovementPoints(context.kitEffectState, characterId) +
            restoreConstellationFourPoints(context.kitEffectState, characterId, constellationCount) +
            takeKitScaleMovementPoints(context.kitEffectState, characterId);
          if (points <= 0) return;
          const overflow = generateKitNightsoulPoints(context, points, NIGHTSOUL_POINTS, characterId);
          if (constellationCount >= CONSTELLATION_4)
            addKitStatus(context.kitEffectState, characterId, {
              id: CONSTELLATION_4_OVERFLOW_ID,
              secondsRemaining: Number.POSITIVE_INFINITY,
              stacks: overflow,
            });
          // The overflow gives the field character Extreme Force, and none while no character is on the field
          const { fieldCharacterId } = context.kitEffectState;
          if (overflow > 0 && constellationCount >= CONSTELLATION_6 && fieldCharacterId !== undefined)
            addExtremeForce(context.kitEffectState, fieldCharacterId);
          if (points >= 1) healWarmingUp(context, characterId);
        },
      );
    },
  },
  // The Electro Swift Stormflight plays in place of her charged attack while her blessing lasts
  chargedAttackVariant: {
    checkIsActive: ({ activeCombatant, kitEffectState }) =>
      checkHasKitStatus(kitEffectState.effects, activeCombatant.characterId, NIGHTSOUL_BLESSING_STATUS_ID),
    hits: [
      {
        onStrike: ({ activeCombatant, kitEffectState, party }) => {
          if (activeCombatant.ascension >= ASCENSION_1)
            addPreciseMovement(kitEffectState, party, activeCombatant.characterId, activeCombatant.constellationCount);
        },
      },
    ],
  },
  getPassiveBonuses: (combatant, _healthShare, _deployedCombatants, effects) =>
    checkIsKitStatusActive(effects, combatant.characterId, PRECISE_MOVEMENT_ID)
      ? [{ amount: PRECISE_MOVEMENT_ATTACK_PERCENT, attribute: Attribute.AttackPercent }]
      : [],
  onKitEvent: (event, { activeCombatant, kitEffectState, party }, combatant) => {
    const { characterId, constellationCount } = combatant;
    // Warming Up is given by a Nightsoul burst that goes off anywhere in the team, on the field or off it, as gcsim
    // Subscribes
    if (event.kind === KitEventKind.NightsoulBurst && combatant.ascension >= ASCENSION_4)
      addKitStatus(kitEffectState, characterId, { id: IANSAN_WARMING_UP_ID, secondsRemaining: WARMING_UP_SECONDS });
    // Another member's burst, while her restore runs and she is off the field, gives her Surging Force once per burst
    // Of hers, as gcsim's OnBurst subscription does
    if (
      event.kind === KitEventKind.BurstUsed &&
      constellationCount >= CONSTELLATION_4 &&
      activeCombatant.characterId !== characterId &&
      checkIsKitStatusActive(kitEffectState.effects, characterId, BURST_RESTORE_ID) &&
      !checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_4_GENERATED_ID)
    ) {
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_4_STACKS_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
        stacks: CONSTELLATION_4_STACKS,
      });
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_4_GENERATED_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
      });
    }
    // The blessing's exit, by its seconds or by its points, ends Precise Movement and the burst's restore, as gcsim's
    // ExitNightsoul deletes a1Key and resets burstSrc, so a blessing she enters again resumes neither. The party ATK
    // That Constellation 2 gave runs on Precise Movement, so it ends with it
    if (
      event.kind === KitEventKind.EffectExpired &&
      event.effect.kind === KitEffectKind.Status &&
      event.effect.characterId === characterId &&
      event.effect.id === NIGHTSOUL_BLESSING_STATUS_ID
    ) {
      endKitStatus(kitEffectState, characterId, PRECISE_MOVEMENT_ID);
      endKitStatus(kitEffectState, characterId, BURST_RESTORE_ID);
      removeKitEffects(
        kitEffectState,
        (effect) => effect.kind === KitEffectKind.Buff && effect.source === CONSTELLATION_2_SOURCE,
      );
    }
    // Ascension 1 arms its four points on a gain or consumption of her points while she is on the field, as gcsim's
    // Nightsoul generate and consume callbacks do, and holds the arming for 2.8 seconds once it has
    if (
      (event.kind === KitEventKind.NightsoulPointsGained || event.kind === KitEventKind.NightsoulPointsConsumed) &&
      event.characterId === characterId &&
      activeCombatant.characterId === characterId &&
      checkIsKitStatusActive(kitEffectState.effects, characterId, PRECISE_MOVEMENT_ID) &&
      !checkIsKitStatusActive(kitEffectState.effects, characterId, PRECISE_MOVEMENT_ARMING_COOLDOWN_ID)
    ) {
      addKitStatus(kitEffectState, characterId, {
        id: PRECISE_MOVEMENT_ARMING_COOLDOWN_ID,
        secondsRemaining: PRECISE_MOVEMENT_ARMING_COOLDOWN_SECONDS,
      });
      addKitStatus(kitEffectState, characterId, {
        id: PRECISE_MOVEMENT_ARMED_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
      });
    }
    // Constellation 1's energy, as gcsim
    // (MIT) iansan/cons.go c1 gives it: each 6 points her blessing consumes restore her 15
    // Energy, then her cooldown of 18 seconds starts, and points consumed while it runs are not counted
    if (
      event.kind !== KitEventKind.NightsoulPointsConsumed ||
      event.characterId !== characterId ||
      constellationCount < CONSTELLATION_1 ||
      checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_1_COOLDOWN_ID)
    )
      return;
    const points =
      (findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_1_POINTS_ID)?.stacks ?? 0) + event.points;
    if (!checkIsAmountReached(points, CONSTELLATION_1_POINTS)) {
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_1_POINTS_ID,
        secondsRemaining: Number.POSITIVE_INFINITY,
        stacks: points,
      });
      return;
    }
    // The count starts again from none, and the energy and the cooldown come with it
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_1_POINTS_ID,
      secondsRemaining: Number.POSITIVE_INFINITY,
      stacks: 0,
    });
    startKitCooldown(kitEffectState, characterId, CONSTELLATION_1_COOLDOWN_ID, CONSTELLATION_1_COOLDOWN_SECONDS);
    gainPartyMemberEnergy(party, combatant, CONSTELLATION_1_ENERGY);
  },
  // As gcsim's OnMovement does for her burst's restore, the field character's movement is logged on the Kinetic Energy
  // Scale while it is up, but none of Iansan's own, as she is not the active character then
  onStep: ({ kitEffectState }, { characterId }, _stepSeconds, movement = 0) => {
    if (movement <= 0 || kitEffectState.fieldCharacterId === characterId) return;
    const scale = findKitStatus(kitEffectState.effects, characterId, KINETIC_ENERGY_SCALE_ID);
    if (scale && scale.secondsRemaining > 0) scale.stacks = (scale.stacks ?? 0) + movement;
  },
  skill: {
    onStart: ({ activeCombatant, kitEffectState }) => {
      enterKitNightsoulBlessing(kitEffectState, activeCombatant.characterId, {
        nightsoulRate: NIGHTSOUL_RATE,
        points: NIGHTSOUL_POINTS,
        secondsRemaining: NIGHTSOUL_BLESSING_SECONDS,
      });
    },
  },
});
