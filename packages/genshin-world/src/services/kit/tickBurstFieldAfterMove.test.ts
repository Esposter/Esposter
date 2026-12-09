import type { Combatant } from "#src/models/kit/Combatant";
import type { KitAction } from "#src/models/kit/KitAction";
import type { KitField } from "#src/models/kit/KitField";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { createKitTestContext } from "#src/services/kit/createKitTestContext.test";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { describe } from "vitest";

// Casts a burst, moves the body after the cast, and ticks the burst's field once, returning the summon the tick makes
export const tickBurstFieldAfterMove = (burst: KitAction, combatant: Combatant): KitSummon | undefined => {
  const context = createKitTestContext(combatant);
  burst.onStart?.(context);
  const field = context.kitEffectState.effects.find(
    (effect): effect is KitField => effect.kind === KitEffectKind.Field,
  );
  context.body.position.x = 1;
  field?.onTick(context, 0);
  return context.kitEffectState.effects.find((effect): effect is KitSummon => effect.kind === KitEffectKind.Summon);
};

describe.todo("tickBurstFieldAfterMove");
