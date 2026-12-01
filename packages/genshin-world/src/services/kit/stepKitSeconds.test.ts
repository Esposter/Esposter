import type { KitContext } from "#src/models/kit/KitContext";

import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { stepKitEffects } from "#src/services/kit/effects/stepKitEffects";
import { describe } from "vitest";

// The given seconds stepped through the team's effects at the world's fixed step
export const stepKitSeconds = (context: KitContext, seconds: number) => {
  for (let stepIndex = 0; stepIndex < Math.round(seconds / FIXED_STEP_SECONDS); stepIndex++)
    stepKitEffects(FIXED_STEP_SECONDS, context);
};

describe.todo("stepKitSeconds");
