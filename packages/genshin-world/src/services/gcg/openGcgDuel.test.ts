import type { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { Element } from "#src/models/shared/Element";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createGcgDuel } from "#src/services/gcg/createGcgDuel";
import { prepareGcgSide } from "#src/services/gcg/prepareGcgSide";
import { readGcgDeck } from "#src/services/gcg/readGcgDeck";
import { readGcgStandardRule } from "#src/services/gcg/readGcgStandardRule";
import { rerollGcgDice } from "#src/services/gcg/rerollGcgDice";
import { takeOne } from "@esposter/shared";
import { createSeededRandom } from "genshin-engine";
import { describe } from "vitest";

// A duel of two decks by their ids, each side prepared and rolled from the seed, before any turn is taken. The first
// Side is the one acting, with the dice given on its side when some are
export const openGcgDuel = async (
  [firstDeckId, secondDeckId]: [number, number],
  seed: number,
  dice?: (Element | GcgDieFace)[],
): Promise<GcgDuel> => {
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
  if (dice !== undefined) takeOne(duel.sides, 0).dice = dice;
  return duel;
};

describe.todo("openGcgDuel");
