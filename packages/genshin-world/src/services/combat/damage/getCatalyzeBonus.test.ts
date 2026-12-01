import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { CatalyzeReactionType } from "#src/models/combat/CatalyzeReactionType";
import { getCatalyzeBonus } from "#src/services/combat/damage/getCatalyzeBonus";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { describe, expect, test } from "vitest";

const { characterLevelMultiplierMap } = await readLevelCoefficientTables(GAME_DATA_LOCAL_BASE_URL);

describe(getCatalyzeBonus, () => {
  const spreadBonus = 1808.57;

  test.each([
    [CatalyzeReactionType.Aggravate, 1663.88],
    [CatalyzeReactionType.Spread, spreadBonus],
  ])("adds %s's %f to a level 90 character's hit with no mastery", (catalyzeReactionType, bonus) => {
    expect.hasAssertions();

    expect(getCatalyzeBonus(catalyzeReactionType, 90, 0, characterLevelMultiplierMap)).toBeCloseTo(bonus, 2);
  });

  test("raises the bonus by 5 × EM / (EM + 1200)", () => {
    expect.hasAssertions();

    expect(getCatalyzeBonus(CatalyzeReactionType.Spread, 90, 300, characterLevelMultiplierMap)).toBeCloseTo(
      spreadBonus * (1 + (5 * 300) / 1500),
      1,
    );
  });
});
