import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { castKitAction } from "#src/services/kit/castKitAction.test";
import { describe } from "vitest";

// The effects an action's start adds to the kit's state, as the kit's effects hold them once it is cast
export const castEffects = (
  action: KitAction,
  combatant: Combatant,
  kitEffectState: KitEffectState = { effects: [] },
): KitEffect[] => castKitAction(action, combatant, kitEffectState).effects;

describe.todo("castEffects");
