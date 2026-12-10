import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { parseStatTables } from "#src/services/character/parseStatTables";
import { readRawStatTables } from "#src/services/character/readRawStatTables";
import { describe, expect, test } from "vitest";

describe(parseStatTables, () => {
  test("a level coefficient table that fails its schema is refused", async () => {
    expect.hasAssertions();

    const rawStatTables = await readRawStatTables(GAME_DATA_LOCAL_BASE_URL);

    expect(() => parseStatTables({ ...rawStatTables, levelCoefficientTables: [{ level: 1 }] }))
      .toThrowErrorMatchingInlineSnapshot(`
      [ZodError: [
        {
          "expected": "number",
          "code": "invalid_type",
          "path": [
            0,
            "characterLevelMultiplier"
          ],
          "message": "Invalid input: expected number, received undefined"
        },
        {
          "expected": "number",
          "code": "invalid_type",
          "path": [
            0,
            "crystallizeShieldHealth"
          ],
          "message": "Invalid input: expected number, received undefined"
        },
        {
          "expected": "number",
          "code": "invalid_type",
          "path": [
            0,
            "enemyLevelMultiplier"
          ],
          "message": "Invalid input: expected number, received undefined"
        }
      ]]
    `);
  });
});
