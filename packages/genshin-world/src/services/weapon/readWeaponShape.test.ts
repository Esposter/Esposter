import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readWeaponShape } from "#src/services/weapon/readWeaponShape";
import { describe, expect, test } from "vitest";

describe(readWeaponShape, () => {
  // Silver Light, whose texture folder names a held mesh
  const WEAPON_ID = 11438;
  // The Flagpole, whose folder and prefab name none
  const UNPAIRED_WEAPON_ID = 13304;

  test("a weapon paired with a held mesh reads its fitted stacks", async () => {
    expect.hasAssertions();

    const weaponShape = await readWeaponShape(GAME_DATA_LOCAL_BASE_URL, WEAPON_ID);

    expect(weaponShape?.stacks.length).toBeGreaterThan(0);
  });

  test("a weapon paired with none reads no model", async () => {
    expect.hasAssertions();

    await expect(readWeaponShape(GAME_DATA_LOCAL_BASE_URL, UNPAIRED_WEAPON_ID)).resolves.toBeUndefined();
  });
});
