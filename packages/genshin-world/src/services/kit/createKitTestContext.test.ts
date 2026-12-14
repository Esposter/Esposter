import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { createKitBody } from "#src/services/kit/createKitBody";
import { levelCoefficientTables } from "#src/services/kit/levelCoefficientTables.test";
import { createParty } from "#src/services/party/createParty";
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
  levelCoefficientTables,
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

describe.todo("createKitTestContext");
