import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { attachSuperlativeSuperstrength } from "#src/services/gcg/cards/attachSuperlativeSuperstrength";
import { ARATAKI_ITTO_ID } from "#src/services/gcg/cards/constants";
import { takeOne } from "@esposter/shared";

// Attaches Superlative Superstrength to Arataki Itto on the side, when she is on it
export const attachSuperlativeToItto = (duel: GcgDuel, sideIndex: number): void => {
  const itto = takeOne(duel.sides, sideIndex).characters.find(({ character }) => character.id === ARATAKI_ITTO_ID);
  if (itto) attachSuperlativeSuperstrength(itto);
};
