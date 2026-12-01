import type { Attribute } from "#src/models/character/Attribute";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitInput } from "#src/models/kit/KitInput";
import type { KitState } from "#src/models/kit/KitState";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { createKitBody } from "#src/services/kit/createKitBody";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { stepKit } from "#src/services/kit/stepKit";
import { strikeKitEnemies } from "#src/services/kit/strikeKitEnemies";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { createStamina, LocomotionState, STAMINA_MAX } from "genshin-engine";
import { describe } from "vitest";

// The combat state a kit's suite runs it in: the combatant on the field, alone in the deployed team, standing at the
// Origin with no enemies or animals, no effects, no events raised and every roll the lowest, each part replaced by the
// One given
export const createKitTestContext = (combatant: Combatant, context: Partial<KitContext> = {}): KitContext => ({
  activeCombatant: combatant,
  body: createKitBody({ x: 0, z: 0 }),
  characterIdCombatantMap: new Map([[combatant.characterId, combatant]]),
  enemyMap: new Map(),
  enemyTables: {
    enemyDropTableMap: new Map(),
    enemyKindMap: new Map(),
    enemyLevelCurves: {},
    reactionPoiseMap: new Map(),
  },
  expiredEffects: [],
  isSkillHeld: false,
  kitEffectState: { effects: [] },
  locomotionState: LocomotionState.Idle,
  oreStrikes: [],
  outbox: [],
  party: createParty([combatant.characterId]),
  placeWildlifeDrops: () => undefined,
  random: () => 0,
  reactionTriggers: [],
  stamina: createStamina(STAMINA_MAX),
  strikes: [],
  wildlifeList: [],
  worldEffects: [],
  ...context,
});

// The attribute, amount and seconds of each buff in a kit's effects
export const readBuffTuples = (effects: KitEffectState["effects"]) =>
  effects.flatMap((effect): [Attribute, number, number][] =>
    effect.kind === "buff" ? [[effect.attribute, effect.amount, effect.secondsRemaining]] : [],
  );

// The given seconds stepped through the team's effects at the world's fixed step
export const stepKitSeconds = (context: KitContext, seconds: number) => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++)
    stepKitEffects(FIXED_STEP_SECONDS, context);
};

export const SPRINT_INPUT: KitInput = {
  height: 0,
  isAttackHeld: false,
  isAttackPressed: false,
  isBurstPressed: false,
  isSkillHeld: false,
  isSkillPressed: false,
  locomotionState: LocomotionState.Sprint,
};

// The given seconds of sprint stepped through the character on the field's own kit at the fixed step, as the world
// Steps its kit, and not the effects, which stepKitSeconds steps on their own
export const sprintKitSeconds = (context: KitContext, kitState: KitState, seconds: number) => {
  const { activeCombatant, party } = context;
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++)
    stepKit(
      kitState,
      activeCombatant.kit,
      SPRINT_INPUT,
      getPartyMember(party, activeCombatant.characterId),
      createStamina(STAMINA_MAX),
      FIXED_STEP_SECONDS,
      [],
      context,
    );
};

// The given seconds stepped as the world steps them, one fixed step at a time, each step's expired effects sent to the
// Team's kits as the world sends them
export const stepKitSecondsSendingExpiries = (context: KitContext, seconds: number) => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++) {
    stepKitEffects(FIXED_STEP_SECONDS, context);
    for (const effect of context.expiredEffects) emitKitEvent({ effect, kind: KitEventKind.EffectExpired }, context);
  }
};

// The given seconds stepped in stepActiveKit's order: each step's effects, then its expired effects, then its strikes
export const stepKitSecondsStriking = (context: KitContext, seconds: number) => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++) {
    stepKitEffects(FIXED_STEP_SECONDS, context);
    for (const effect of context.expiredEffects) emitKitEvent({ effect, kind: KitEventKind.EffectExpired }, context);
    if (context.strikes.length > 0) strikeKitEnemies(context.strikes, context);
  }
};

// The effects an action's start adds to the kit's state, which the action is run in and returned
export const castKitAction = (
  action: KitAction,
  combatant: Combatant,
  kitEffectState: KitEffectState = { effects: [] },
): KitEffectState => {
  action.onStart?.(createKitTestContext(combatant, { kitEffectState }));
  return kitEffectState;
};

// The effects an action's start adds to the kit's state, as the kit's effects hold them once it is cast
export const castEffects = (
  action: KitAction,
  combatant: Combatant,
  kitEffectState: KitEffectState = { effects: [] },
): KitEffect[] => castKitAction(action, combatant, kitEffectState).effects;

describe.todo("createKitTestContext");
