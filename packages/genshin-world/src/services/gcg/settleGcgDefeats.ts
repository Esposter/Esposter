import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { GcgAura } from "#src/models/gcg/GcgAura";
import { GcgOutcome } from "#src/models/gcg/GcgOutcome";
import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { notifyGcgOpposingDefeat } from "#src/services/gcg/notifyGcgOpposingDefeat";
import { replaceGcgDefeat } from "#src/services/gcg/replaceGcgDefeat";

// Discards what each character at no HP held, asks a side for a replacement when its active fell and another stands,
// And ends the duel for the other side once a side has none standing
export const settleGcgDefeats = (duel: GcgDuel, standingBefore: boolean[][]): void => {
  const defeatedSideIndices: number[] = [];
  for (const [sideIndex, side] of duel.sides.entries()) {
    for (const [characterIndex, character] of side.characters.entries()) {
      if (character.hp > 0) continue;
      if (standingBefore[sideIndex]?.[characterIndex] && replaceGcgDefeat(duel, sideIndex, characterIndex)) continue;
      if (standingBefore[sideIndex]?.[characterIndex]) {
        side.hasDefeatedCharacter = true;
        defeatedSideIndices.push(sideIndex);
      }
      // A defeat discards the character's equipment and statuses with its aura, Energy, Frozen and shield, as the rules
      // State (Genius Invokation TCG/Rules, "Other Rules", the Defeated row)
      character.aura = GcgAura.None;
      character.energy = 0;
      character.equipments = [];
      character.isFrozen = false;
      character.shield = 0;
      character.statuses = [];
    }
    const isStanding = side.characters.some((character) => character.hp > 0);
    const active = side.characters.at(side.activeIndex);
    if (isStanding && active && active.hp <= 0) side.isReplacementPending = true;
    if (!isStanding) {
      duel.phase = GcgPhase.Ended;
      duel.outcome = GcgOutcome.Victory;
      duel.winnerSideIndex = 1 - sideIndex;
    }
  }
  for (const sideIndex of defeatedSideIndices) notifyGcgOpposingDefeat(duel, 1 - sideIndex);
};
