import type { KitActionBehaviour } from "#src/models/kit/KitActionBehaviour";
import type { KitBehaviour } from "#src/models/kit/KitBehaviour";
import type { KitRecordReader } from "#src/models/kit/KitRecordReader";

import { LunarReactionType } from "#src/models/combat/LunarReactionType";
import { KitEventKind } from "#src/models/kit/KitEventKind";
import { checkIsInLunarPhaseShift } from "#src/services/kit/characters/zibai/checkIsInLunarPhaseShift";
import { checkIsAscendantGleam } from "#src/services/kit/checkIsAscendantGleam";
import { CONSTELLATION_2 } from "#src/services/kit/constants";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { enterKitStance } from "#src/services/kit/effects/enterKitStance";
import { findKitStance } from "#src/services/kit/effects/findKitStance";
import { gainKitResource } from "#src/services/kit/effects/gainKitResource";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { spendKitResource } from "#src/services/kit/effects/spendKitResource";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const ZIBAI_CHARACTER_ID = 10_000_126;
// The Phase Shift Radiance the shift accrues and Spirit Steed's Stride spends, the cooldowns that let each gain come
// Once a Time, and the Strides a shift lasts for
export const PHASE_SHIFT_RADIANCE_STATUS_ID = "phase-shift-radiance";
const PHASE_SHIFT_RADIANCE_MAXIMUM = 100;
const RADIANCE_PER_SECOND = 10;
const RADIANCE_PER_NORMAL_ATTACK = 5;
const NORMAL_ATTACK_RADIANCE_STATUS_ID = "phase-shift-radiance-normal-attack";
const NORMAL_ATTACK_RADIANCE_COOLDOWN_SECONDS = 0.5;
const MOONSIGN_RADIANCE = 35;
const MOONSIGN_RADIANCE_STATUS_ID = "phase-shift-radiance-moonsign";
const MOONSIGN_RADIANCE_COOLDOWN_SECONDS = 4;
const SPIRIT_STEED_STRIDE_RADIANCE = 70;
const SPIRIT_STEED_STRIDE_COUNT_STATUS_ID = "spirit-steed-stride";
const SPIRIT_STEED_STRIDES_PER_SHIFT = 4;
// Constellation 2, At Birth Are Souls Born, and in Death Leave But Husks: while the Lunar Phase Shift stands, every
// Party member's Lunar-Crystallize DMG is raised 30%, as the table's paramList 0.3 gives
const CONSTELLATION_2_LUNAR_CRYSTALLIZE_DAMAGE_BONUS = 0.3;
// Zibai's behaviour: Heaven and Earth Made Manifest enters the Lunar Phase Shift for its record's seconds.
// That is at most 15, as the wiki gives it, where her normal attacks and charged attack are Geo.
// Her skill is Spirit Steed's Stride.
// The shift accrues Phase Shift Radiance: 10 a second, 5 for a normal attack's hit once every half second.
// It also gains 35 for each Lunar-Crystallize nearby party members trigger while Ascendant Gleam holds.
// That happens once every four seconds.
// Spirit Steed's Stride spends 70 of it and resets the cooldown on the Moonsign's Radiance.
// The fourth Stride ends the shift.
// Her strikes outside the shift, her burst and her plunges are her record's alone.
// Her frames and areas are provisional, read from a borrowed donor's gcsim hitmarks and areas.
// The fourth normal attack's extra instance of Geo DMG is the stance's second hit there.
// Ascendant Gleam gates it through its landing condition.
// Not built, each waiting on its own rule: the normal attack's Radiance is read at its first hit's hitmark.
// It is not read at a hit on an enemy, since no event tells the two apart.
// Constellation 1 needs Heaven and Earth Made Manifest's effects, which the kit does not build.
// Constellation 2's Lunar-Crystallize DMG is built on the shift's stance.
// Constellation 4 needs the Lunar Phase Shift's effects, which the kit does not build.
// Constellation 6 needs the Lunar Phase Shift's effects, which the kit does not build.
export const createZibaiKitBehaviour = ({ readParameter, readStance }: KitRecordReader): KitBehaviour => {
  const lunarPhaseShiftSeconds = readParameter("lunarPhaseShiftSeconds");
  const spiritSteedStride: KitActionBehaviour = {
    canStart: ({ activeCombatant: { characterId }, kitEffectState }) =>
      countKitResource(kitEffectState.effects, characterId, PHASE_SHIFT_RADIANCE_STATUS_ID) >=
      SPIRIT_STEED_STRIDE_RADIANCE,
    onStart: ({ activeCombatant: { characterId }, kitEffectState }) => {
      gainKitResource(
        kitEffectState,
        characterId,
        PHASE_SHIFT_RADIANCE_STATUS_ID,
        -SPIRIT_STEED_STRIDE_RADIANCE,
        PHASE_SHIFT_RADIANCE_MAXIMUM,
      );
      removeKitEffects(
        kitEffectState,
        (effect) =>
          effect.kind === KitEffectKind.Status &&
          effect.characterId === characterId &&
          effect.id === MOONSIGN_RADIANCE_STATUS_ID,
      );
      const strides = gainKitResource(
        kitEffectState,
        characterId,
        SPIRIT_STEED_STRIDE_COUNT_STATUS_ID,
        1,
        SPIRIT_STEED_STRIDES_PER_SHIFT,
      );
      if (strides >= SPIRIT_STEED_STRIDES_PER_SHIFT)
        removeKitEffects(
          kitEffectState,
          (effect) => effect.kind === KitEffectKind.Stance && effect.characterId === characterId,
        );
    },
  };
  const lunarPhaseShift = readStance("lunarPhaseShift", {
    normalAttacks: [{}, {}, {}, { hits: [{}, { landsWhen: checkIsAscendantGleam }] }],
    skill: spiritSteedStride,
  });
  const heavenAndEarthMadeManifest: KitActionBehaviour = {
    onStart: ({ activeCombatant: combatant, kitEffectState }) => {
      spendKitResource(kitEffectState, combatant.characterId, SPIRIT_STEED_STRIDE_COUNT_STATUS_ID);
      enterKitStance(kitEffectState, combatant, lunarPhaseShift, lunarPhaseShiftSeconds);
    },
  };
  return {
    checkIsSkillCooldownWaived: checkIsInLunarPhaseShift,
    getPartyReactionBonus: (_member, { reactionType }, context) =>
      context.activeCombatant.constellationCount >= CONSTELLATION_2 &&
      checkIsInLunarPhaseShift(context) &&
      reactionType === LunarReactionType.LunarCrystallize
        ? { damageBonus: CONSTELLATION_2_LUNAR_CRYSTALLIZE_DAMAGE_BONUS }
        : {},
    getSkillCooldownMultiplier: (context) => (checkIsInLunarPhaseShift(context) ? 0 : 1),
    onKitEvent: (event, context, combatant) => {
      const { characterId } = combatant;
      const { kitEffectState } = context;
      if (!findKitStance(kitEffectState.effects, characterId)) return;
      if (event.kind === KitEventKind.NormalAttackLanded && context.activeCombatant.characterId === characterId) {
        if (
          startKitCooldown(
            kitEffectState,
            characterId,
            NORMAL_ATTACK_RADIANCE_STATUS_ID,
            NORMAL_ATTACK_RADIANCE_COOLDOWN_SECONDS,
          )
        )
          gainKitResource(
            kitEffectState,
            characterId,
            PHASE_SHIFT_RADIANCE_STATUS_ID,
            RADIANCE_PER_NORMAL_ATTACK,
            PHASE_SHIFT_RADIANCE_MAXIMUM,
          );
        return;
      }
      if (
        event.kind === KitEventKind.ReactionTriggered &&
        event.striker.characterId !== characterId &&
        event.reactions.some(({ reactionType }) => reactionType === LunarReactionType.LunarCrystallize) &&
        checkIsAscendantGleam(context) &&
        startKitCooldown(kitEffectState, characterId, MOONSIGN_RADIANCE_STATUS_ID, MOONSIGN_RADIANCE_COOLDOWN_SECONDS)
      )
        gainKitResource(
          kitEffectState,
          characterId,
          PHASE_SHIFT_RADIANCE_STATUS_ID,
          MOONSIGN_RADIANCE,
          PHASE_SHIFT_RADIANCE_MAXIMUM,
        );
    },
    onStep: ({ kitEffectState }, { characterId }, stepSeconds) => {
      if (findKitStance(kitEffectState.effects, characterId))
        gainKitResource(
          kitEffectState,
          characterId,
          PHASE_SHIFT_RADIANCE_STATUS_ID,
          RADIANCE_PER_SECOND * stepSeconds,
          PHASE_SHIFT_RADIANCE_MAXIMUM,
        );
    },
    skill: heavenAndEarthMadeManifest,
  };
};
