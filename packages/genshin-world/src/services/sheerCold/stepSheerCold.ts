import type { SheerCold } from "#src/models/sheerCold/SheerCold";
import type { SheerColdStep } from "#src/models/sheerCold/SheerColdStep";

import {
  SHEER_COLD_DAMAGE_INTERVAL_SECONDS,
  SHEER_COLD_GAIN_PER_SECOND,
  SHEER_COLD_HEAT_DRAIN_PER_SECOND,
  SHEER_COLD_LEAVE_DRAIN_PER_SECOND,
  SHEER_COLD_MAXIMUM,
  SHEER_COLD_SNOWSTORM_MODIFIER,
  SHEER_COLD_SWIM_MODIFIER,
} from "#src/services/sheerCold/constants";

// One step of the gauge over its seconds, written into `sheerCold` in place so a quiet step allocates nothing, and
// Returning the damage intervals it deals, which the caller turns into damage. Heat near the character drains it
// Wherever it stands; otherwise the subzero Climate Fills it, faster while swimming or in a snowstorm and less under
// An anti-cold, which stops it at none, and outside The Climate it drains at the rate of leaving an area. Full at the
// Step's end, it returns the intervals it has stayed Full for, carrying the time short of the next over, and clears
// That time otherwise
export const stepSheerCold = (
  sheerCold: SheerCold,
  { antiColdRatio, isHeated, isInCold, isSnowstorm, isSwimming }: SheerColdStep,
  stepSeconds: number,
): number => {
  let rate = -SHEER_COLD_LEAVE_DRAIN_PER_SECOND;
  if (isHeated) rate = -SHEER_COLD_HEAT_DRAIN_PER_SECOND;
  else if (isInCold)
    rate =
      SHEER_COLD_GAIN_PER_SECOND *
      Math.max(
        0,
        1 +
          (isSwimming ? SHEER_COLD_SWIM_MODIFIER : 0) +
          (isSnowstorm ? SHEER_COLD_SNOWSTORM_MODIFIER : 0) +
          antiColdRatio,
      );
  sheerCold.value = Math.min(SHEER_COLD_MAXIMUM, Math.max(0, sheerCold.value + rate * stepSeconds));
  if (sheerCold.value < SHEER_COLD_MAXIMUM) {
    sheerCold.damageSeconds = 0;
    return 0;
  }
  const seconds = sheerCold.damageSeconds + stepSeconds;
  const intervals = Math.floor(seconds / SHEER_COLD_DAMAGE_INTERVAL_SECONDS);
  sheerCold.damageSeconds = seconds - intervals * SHEER_COLD_DAMAGE_INTERVAL_SECONDS;
  return intervals;
};
