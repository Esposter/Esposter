import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgRule } from "#src/models/gcg/GcgRule";

import { GcgOutcome } from "#src/models/gcg/GcgOutcome";
import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { GCG_ROUND_LIMIT } from "#src/services/gcg/constants";
import { drawGcgCards } from "#src/services/gcg/drawGcgCards";
import { getGcgTurnOrderSideIndices } from "#src/services/gcg/getGcgTurnOrderSideIndices";
import { runGcgEndPhase } from "#src/services/gcg/runGcgEndPhase";
import { startGcgRound } from "#src/services/gcg/startGcgRound";
import { takeOne } from "@esposter/shared";

// The end phase once both sides have declared their round's end: a Frozen status and a switch-in lapse, each side draws
// Its cards from the first side on, and the next round begins with its roll, the side that declared first going first.
// A duel whose next round is the limit concedes to both sides before that round's roll, as the Round Limit gives it
export const endGcgRound = (duel: GcgDuel, rule: GcgRule): void => {
  runGcgEndPhase(duel);
  if (duel.phase === GcgPhase.Ended) return;
  for (const side of duel.sides) {
    side.usedCardIds = [];
    side.usedSkillIds = [];
    for (const character of side.characters) {
      character.isFrozen = false;
      character.isSwitchedIn = false;
    }
    side.dice = [];
    side.hasDeclaredEnd = false;
    side.hasDefeatedCharacter = false;
  }
  for (const sideIndex of getGcgTurnOrderSideIndices(duel))
    drawGcgCards(takeOne(duel.sides, sideIndex), rule.drawCount, rule.handCardLimit);
  if (duel.round + 1 >= GCG_ROUND_LIMIT) {
    duel.phase = GcgPhase.Ended;
    duel.outcome = GcgOutcome.Conceded;
    duel.winnerSideIndex = undefined;
    return;
  }
  duel.round += 1;
  duel.firstSideIndex = duel.nextFirstSideIndex;
  startGcgRound(duel);
};
