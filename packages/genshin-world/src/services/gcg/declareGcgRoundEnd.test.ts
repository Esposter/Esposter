import type { GcgDuel } from "#src/models/gcg/GcgDuel";
import type { GcgSideState } from "#src/models/gcg/GcgSideState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GcgOutcome } from "#src/models/gcg/GcgOutcome";
import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { Element } from "#src/models/shared/Element";
import { createDuel } from "#src/services/gcg/cards/createDuel.test";
import { createSideState } from "#src/services/gcg/cards/createSideState.test";
import { GCG_ROUND_LIMIT } from "#src/services/gcg/constants";
import { createGcgCharacterState } from "#src/services/gcg/createGcgCharacterState.test";
import { declareGcgRoundEnd } from "#src/services/gcg/declareGcgRoundEnd";
import { readGcgStandardRule } from "#src/services/gcg/readGcgStandardRule";
import { createSeededRandom } from "genshin-engine";
import { describe, expect, test } from "vitest";

const TEST_RULE = await readGcgStandardRule(GAME_DATA_LOCAL_BASE_URL);

describe(declareGcgRoundEnd, () => {
  const SEED = 7;
  const HAND_CARD_COUNT = 1;
  const ROUND_BEFORE_LIMIT = GCG_ROUND_LIMIT - 1;
  const DRAW_PILE_CARD_IDS = [201, 202, 203];
  const createRoundEndSide = (): GcgSideState => ({
    ...createSideState([createGcgCharacterState({ character: { element: Element.Pyro } })], [Element.Pyro]),
    drawPile: [...DRAW_PILE_CARD_IDS],
    hand: [101],
  });
  const createRoundEndDuel = (round = 1): GcgDuel => ({
    ...createDuel([createRoundEndSide(), createRoundEndSide()]),
    random: createSeededRandom(SEED),
    round,
  });

  test("should pass the turn to the side still acting, and make the first to declare the next round's first", () => {
    expect.hasAssertions();

    const duel = createRoundEndDuel();
    const result = declareGcgRoundEnd(duel, 0, TEST_RULE);

    expect({
      actingSideIndex: duel.actingSideIndex,
      firstSideIndex: duel.firstSideIndex,
      nextFirstSideIndex: duel.nextFirstSideIndex,
      phase: duel.phase,
      result,
    }).toStrictEqual({
      actingSideIndex: 1,
      firstSideIndex: 0,
      nextFirstSideIndex: 0,
      phase: GcgPhase.Action,
      result: GcgActionResult.Done,
    });
  });

  test("should close the round once both sides declare, drawing two cards each and rolling the next round", () => {
    expect.hasAssertions();

    const duel = createRoundEndDuel();
    declareGcgRoundEnd(duel, 0, TEST_RULE);
    declareGcgRoundEnd(duel, 1, TEST_RULE);

    expect({
      handSizes: duel.sides.map(({ hand }) => hand.length),
      phase: duel.phase,
      round: duel.round,
    }).toStrictEqual({ handSizes: [HAND_CARD_COUNT + 2, HAND_CARD_COUNT + 2], phase: GcgPhase.Roll, round: 2 });
  });

  test("a duel with no winner concedes once Round 15 begins", () => {
    expect.hasAssertions();

    const duel = createRoundEndDuel(ROUND_BEFORE_LIMIT);
    declareGcgRoundEnd(duel, 0, TEST_RULE);
    declareGcgRoundEnd(duel, 1, TEST_RULE);

    expect({
      outcome: duel.outcome,
      phase: duel.phase,
      round: duel.round,
      winnerSideIndex: duel.winnerSideIndex,
    }).toStrictEqual({
      outcome: GcgOutcome.Conceded,
      phase: GcgPhase.Ended,
      round: ROUND_BEFORE_LIMIT,
      winnerSideIndex: undefined,
    });
  });
});
