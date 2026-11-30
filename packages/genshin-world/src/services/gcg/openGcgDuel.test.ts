import type { GcgDuel } from "#src/models/gcg/GcgDuel";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createGcgDuel } from "#src/services/gcg/createGcgDuel";
import { prepareGcgSide } from "#src/services/gcg/prepareGcgSide";
import { readGcgDeck } from "#src/services/gcg/readGcgDeck";
import { readGcgStandardRule } from "#src/services/gcg/readGcgStandardRule";
import { rerollGcgDice } from "#src/services/gcg/rerollGcgDice";
import { createSeededRandom } from "genshin-engine";
import { describe } from "vitest";

// A duel of two decks by their ids, each side prepared and rolled from the seed, before any turn is taken
export const openGcgDuel = async ([firstDeckId, secondDeckId]: [number, number], seed: number): Promise<GcgDuel> => {
  const duel = createGcgDuel(
    [
      await readGcgDeck(GAME_DATA_LOCAL_BASE_URL, firstDeckId),
      await readGcgDeck(GAME_DATA_LOCAL_BASE_URL, secondDeckId),
    ],
    createSeededRandom(seed),
    await readGcgStandardRule(GAME_DATA_LOCAL_BASE_URL),
  );
  for (const sideIndex of [0, 1]) prepareGcgSide(duel, sideIndex, [], 0);
  for (const sideIndex of [0, 1]) rerollGcgDice(duel, sideIndex, []);
  return duel;
};

describe.todo("openGcgDuel");
