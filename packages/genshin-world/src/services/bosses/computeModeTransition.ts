import type { PerpetualMechanicalArrayFight } from "#src/models/bosses/PerpetualMechanicalArrayFight";
import type { PerpetualMechanicalArrayModeTransition } from "#src/models/bosses/PerpetualMechanicalArrayModeTransition";

import { PerpetualMechanicalArrayMode } from "#src/models/bosses/PerpetualMechanicalArrayMode";
import {
  PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_EXIT_SECONDS,
  PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_HEALTH,
  PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_SECONDS,
  PERPETUAL_MECHANICAL_ARRAY_INVULNERABLE_SECONDS,
  PERPETUAL_MECHANICAL_ARRAY_PARALYSIS_SECONDS,
} from "#src/services/bosses/constants";

// The mode the fight moves into next, if its current one is over. A disabled sentinel paralyses the boss in Defensive
// Mode before its exit time is read, and each mode's seconds carry past its end into the next, so one long step crosses
// Several
export const computeModeTransition = (
  { fightSeconds, isDefensiveModeTriggered, mode, modeSeconds }: PerpetualMechanicalArrayFight,
  healthFraction: number,
  isSentinelDisabled: boolean,
): PerpetualMechanicalArrayModeTransition | undefined => {
  if (mode === PerpetualMechanicalArrayMode.Attacking) {
    const isTimedActivation = fightSeconds >= PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_SECONDS;
    if (
      isDefensiveModeTriggered ||
      (!isTimedActivation && healthFraction > PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_HEALTH)
    )
      return undefined;
    return {
      carriedSeconds: Math.max(0, fightSeconds - PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_SECONDS),
      perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode.DefensiveMode,
    };
  }
  if (mode === PerpetualMechanicalArrayMode.DefensiveMode) {
    if (isSentinelDisabled)
      return { carriedSeconds: 0, perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode.Paralysed };
    if (modeSeconds >= PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_EXIT_SECONDS)
      return {
        carriedSeconds: modeSeconds - PERPETUAL_MECHANICAL_ARRAY_DEFENSIVE_MODE_EXIT_SECONDS,
        perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode.Attacking,
      };
    return undefined;
  }

  if (mode === PerpetualMechanicalArrayMode.Paralysed && modeSeconds >= PERPETUAL_MECHANICAL_ARRAY_PARALYSIS_SECONDS)
    return {
      carriedSeconds: modeSeconds - PERPETUAL_MECHANICAL_ARRAY_PARALYSIS_SECONDS,
      perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode.Invulnerable,
    };
  if (
    mode === PerpetualMechanicalArrayMode.Invulnerable &&
    modeSeconds >= PERPETUAL_MECHANICAL_ARRAY_INVULNERABLE_SECONDS
  )
    return {
      carriedSeconds: modeSeconds - PERPETUAL_MECHANICAL_ARRAY_INVULNERABLE_SECONDS,
      perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode.Attacking,
    };
  return undefined;
};
