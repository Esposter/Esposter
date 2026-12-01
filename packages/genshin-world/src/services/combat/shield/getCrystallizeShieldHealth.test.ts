import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { getCrystallizeShieldHealth } from "#src/services/combat/shield/getCrystallizeShieldHealth";
import { describe, expect, test } from "vitest";

const { crystallizeShieldHealthMap } = await readLevelCoefficientTables(GAME_DATA_LOCAL_BASE_URL);

describe(getCrystallizeShieldHealth, () => {
  test("grants a level 90 character with no mastery a shield of 1851.06", () => {
    expect.hasAssertions();

    expect(getCrystallizeShieldHealth(90, 0, crystallizeShieldHealthMap)).toBeCloseTo(1851.06, 2);
  });

  test.each([
    [100, 0.296],
    [500, 1.168],
    [1000, 1.85],
  ])("raises the shield of a character with %i mastery by %f", (elementalMastery, bonus) => {
    expect.hasAssertions();

    expect(
      getCrystallizeShieldHealth(90, elementalMastery, crystallizeShieldHealthMap) /
        getCrystallizeShieldHealth(90, 0, crystallizeShieldHealthMap),
    ).toBeCloseTo(1 + bonus, 3);
  });
});
