import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { describe, expect, test } from "vitest";

describe(readLevelCoefficientTables, () => {
  test("a level coefficient is read from its published record", async () => {
    expect.hasAssertions();

    const { characterLevelMultiplierMap, enemyLevelMultiplierMap } =
      await readLevelCoefficientTables(GAME_DATA_LOCAL_BASE_URL);

    expect(characterLevelMultiplierMap[58]).toBe(452.95105);
    expect(enemyLevelMultiplierMap[58]).toBe(452.5668);
  });
});
