import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { describe } from "vitest";

// The effects an action's start adds to the kit's state, which the action is run in and returned
export const castKitAction = (
  action: KitAction,
  combatant: Combatant,
  kitEffectState: KitEffectState = { effects: [] },
): KitEffectState => {
  action.onStart?.(createKitTestContext(combatant, { kitEffectState }));
  return kitEffectState;
};

describe.todo("castKitAction");
