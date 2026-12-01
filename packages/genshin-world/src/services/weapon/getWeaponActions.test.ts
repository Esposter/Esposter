import { UPGRADABLE_WEAPON_DATA } from "#src/services/weapon/constants.test";
import { getWeaponActions } from "#src/services/weapon/getWeaponActions";
import { describe, expect, test } from "vitest";

describe(getWeaponActions, () => {
  test("ascend is offered only at the level cap", () => {
    expect.hasAssertions();
    expect(
      getWeaponActions({ ascension: 0, experience: 0, id: 1, level: 19, refinement: 1 }, UPGRADABLE_WEAPON_DATA),
    ).toStrictEqual({ canAscend: false, canRefine: true });
    expect(
      getWeaponActions({ ascension: 0, experience: 0, id: 1, level: 20, refinement: 1 }, UPGRADABLE_WEAPON_DATA),
    ).toStrictEqual({ canAscend: true, canRefine: true });
  });

  test("ascend is not offered at the last phase's cap", () => {
    expect.hasAssertions();
    expect(
      getWeaponActions({ ascension: 1, experience: 0, id: 1, level: 40, refinement: 1 }, UPGRADABLE_WEAPON_DATA),
    ).toStrictEqual({ canAscend: false, canRefine: true });
  });

  test("refine is not offered at rank five", () => {
    expect.hasAssertions();
    expect(
      getWeaponActions({ ascension: 0, experience: 0, id: 1, level: 1, refinement: 5 }, UPGRADABLE_WEAPON_DATA),
    ).toStrictEqual({ canAscend: false, canRefine: false });
  });

  test("refine is not offered for a weapon with no refinement costs", () => {
    expect.hasAssertions();
    expect(
      getWeaponActions(
        { ascension: 0, experience: 0, id: 1, level: 1, refinement: 1 },
        { ...UPGRADABLE_WEAPON_DATA, rarity: 2, refinementCosts: [] },
      ),
    ).toStrictEqual({ canAscend: false, canRefine: false });
  });
});
