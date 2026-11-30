import type { PerpetualMechanicalArrayFight } from "#src/models/bosses/PerpetualMechanicalArrayFight";

import { PerpetualMechanicalArrayMode } from "#src/models/bosses/PerpetualMechanicalArrayMode";
import { computeModeTransition } from "#src/services/bosses/computeModeTransition";

// The fight as it begins: attacking, with no time spent and Defensive Mode not yet triggered
export const PERPETUAL_MECHANICAL_ARRAY_FIGHT_START: PerpetualMechanicalArrayFight = {
  fightSeconds: 0,
  isDefensiveModeTriggered: false,
  mode: PerpetualMechanicalArrayMode.Attacking,
  modeSeconds: 0,
};
// Steps the fight by the time that passed, the boss's health as a share of its max and whether its highlighted sentinel
// Has been disabled since. It returns the fight and the modes it entered, in order, so the arena starts and stops what
// Each one brings: the boss attacks only while Attacking, and its attack pattern starts again from its first move when
// Attacking resumes
export const stepPerpetualMechanicalArrayFight = (
  fight: PerpetualMechanicalArrayFight,
  elapsedSeconds: number,
  healthFraction: number,
  isSentinelDisabled: boolean,
): { fight: PerpetualMechanicalArrayFight; modesEntered: PerpetualMechanicalArrayMode[] } => {
  const current: PerpetualMechanicalArrayFight = {
    ...fight,
    fightSeconds: fight.fightSeconds + elapsedSeconds,
    modeSeconds: fight.modeSeconds + elapsedSeconds,
  };
  const modesEntered: PerpetualMechanicalArrayMode[] = [];
  let transition = computeModeTransition(current, healthFraction, isSentinelDisabled);
  while (transition !== undefined) {
    const { carriedSeconds, perpetualMechanicalArrayMode } = transition;
    if (perpetualMechanicalArrayMode === PerpetualMechanicalArrayMode.DefensiveMode)
      current.isDefensiveModeTriggered = true;
    current.mode = perpetualMechanicalArrayMode;
    current.modeSeconds = carriedSeconds;
    modesEntered.push(perpetualMechanicalArrayMode);
    transition = computeModeTransition(current, healthFraction, isSentinelDisabled);
  }

  return { fight: current, modesEntered };
};
