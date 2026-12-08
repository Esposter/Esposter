import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readWeaponIconOutlines } from "#src/services/weapon/readWeaponIconOutlines";
import { describe, expect, test } from "vitest";

describe(readWeaponIconOutlines, () => {
  test("the published icon outlines parse, holding a weapon's loops by its id", async () => {
    expect.hasAssertions();

    const outlines = await readWeaponIconOutlines(GAME_DATA_LOCAL_BASE_URL);

    expect(Object.keys(outlines).length).toBeGreaterThan(0);
  });
});
