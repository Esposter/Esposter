import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { computeAdventureExpAtRank } from "#src/services/adventureRank/computeAdventureExpAtRank";
import { MAX_ADVENTURE_RANK, MORA_PER_EXCESS_ADVENTURE_EXP } from "#src/services/adventureRank/constants";
import { ASCENSION_QUEST_IDS } from "#src/services/adventureRank/constants.test";
import { gainAdventureExp } from "#src/services/adventureRank/gainAdventureExp";
import { readAdventureRankTables } from "#src/services/adventureRank/readAdventureRankTables";
import { describe, expect, test } from "vitest";

const adventureRankTables = await readAdventureRankTables(GAME_DATA_LOCAL_BASE_URL);

describe(gainAdventureExp, () => {
  const noQuest = new Set<string>();
  const gain = computeAdventureExpAtRank(adventureRankTables.levels, 2);
  const maxAdventureExp = computeAdventureExpAtRank(adventureRankTables.levels, MAX_ADVENTURE_RANK);

  test("eXP is added and no Mora paid below the total", () => {
    expect.hasAssertions();

    expect(gainAdventureExp(adventureRankTables, 0, gain, noQuest)).toStrictEqual({ adventureExp: gain, moraPaid: 0 });
  });

  test("eXP past the total of a held rank is not gained, and no Mora is paid for it", () => {
    expect.hasAssertions();

    expect(gainAdventureExp(adventureRankTables, maxAdventureExp, gain, noQuest)).toStrictEqual({
      adventureExp: maxAdventureExp,
      moraPaid: 0,
    });
  });

  test("a gain at rank 60 pays ten Mora for each point", () => {
    expect.hasAssertions();

    expect(gainAdventureExp(adventureRankTables, maxAdventureExp, gain, ASCENSION_QUEST_IDS)).toStrictEqual({
      adventureExp: maxAdventureExp,
      moraPaid: gain * MORA_PER_EXCESS_ADVENTURE_EXP,
    });
  });
});
