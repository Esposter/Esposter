import type { Party } from "#src/models/party/Party";

import { VERDANT_DEW_GATHER_SECONDS, VERDANT_DEW_MAXIMUM_COUNT } from "#src/services/party/constants";
import { runDownSeconds } from "#src/services/runDownSeconds";

// The party's Verdant Dew some seconds on, written in place: while a Lunar-Bloom lets it gather and the party holds
// Fewer than the most, the seconds gather toward the next Dew, which is gained once they reach a Dew's, and what was
// Gathered toward it is kept between Lunar-Blooms, as gcsim (MIT) pkg/core/player/verdantdew.go keeps it
export const stepVerdantDew = ({ step, verdantDew }: Party, stepSeconds: number): void => {
  if (step.verdantGatheringSeconds <= 0) return;
  if (verdantDew.count < VERDANT_DEW_MAXIMUM_COUNT) {
    step.verdantGatheredSeconds += Math.min(stepSeconds, step.verdantGatheringSeconds);
    if (step.verdantGatheredSeconds >= VERDANT_DEW_GATHER_SECONDS) {
      verdantDew.count++;
      step.verdantGatheredSeconds = 0;
    }
  }
  step.verdantGatheringSeconds = Math.max(0, runDownSeconds(step.verdantGatheringSeconds, stepSeconds));
};
