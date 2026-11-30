import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { FIXED_STEP_SECONDS } from "#src/services/constants";
import { stepKitTestEffects } from "#src/services/kit/effects/stepKitTestEffects.test";
import { describe } from "vitest";

// Runs the team's effects on at the world's fixed step for the given seconds, as the world steps them
export const stepKitTestEffectsForSeconds = (seconds: number, context: KitContext): KitStrike[] =>
  Array.from({ length: Math.round(seconds / FIXED_STEP_SECONDS) }, () =>
    stepKitTestEffects(FIXED_STEP_SECONDS, context),
  ).flat();

describe.todo("stepKitTestEffectsForSeconds");
