import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readWeaponModel } from "#src/services/weapon/readWeaponModel";
import { describe, expect, test } from "vitest";

describe(readWeaponModel, () => {
  // Silver Light, whose texture folder names a held mesh
  const WEAPON_ID = 11438;
  // Silver Sword, whose folder names none
  const UNPAIRED_WEAPON_ID = 11201;

  test("a weapon paired with a held mesh reads its fitted stacks", async () => {
    expect.hasAssertions();

    const weaponModel = await readWeaponModel(GAME_DATA_LOCAL_BASE_URL, WEAPON_ID);

    expect(weaponModel?.stacks.length).toBeGreaterThan(0);
  });

  test("a weapon paired with none reads no model", async () => {
    expect.hasAssertions();

    await expect(readWeaponModel(GAME_DATA_LOCAL_BASE_URL, UNPAIRED_WEAPON_ID)).resolves.toBeUndefined();
  });
});
