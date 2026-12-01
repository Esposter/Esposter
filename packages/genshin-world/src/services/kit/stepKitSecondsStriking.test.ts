import type { KitContext } from "#src/models/kit/KitContext";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { emitKitEvent } from "#src/services/kit/emitKitEvent";
import { strikeKitEnemies } from "#src/services/kit/strikeKitEnemies";
import { describe } from "vitest";

// The given seconds stepped in stepActiveKit's order: each step's effects, then its expired effects, then its strikes
export const stepKitSecondsStriking = (context: KitContext, seconds: number) => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++) {
    stepKitEffects(FIXED_STEP_SECONDS, context);
    for (const effect of context.expiredEffects) emitKitEvent({ effect, kind: KitEventKind.EffectExpired }, context);
    if (context.strikes.length > 0) strikeKitEnemies(context.strikes, context);
  }
};

describe.todo("stepKitSecondsStriking");
