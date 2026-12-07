import type { Weapon } from "#src/models/weapon/Weapon";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { Attribute } from "#src/models/character/Attribute";
import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { getWeaponDetails } from "#src/services/weapon/getWeaponDetails";
import { ENGLISH_GAME_TEXT } from "genshin-text";
import { describe, expect, test } from "vitest";

describe(getWeaponDetails, () => {
  const WEAPON_DATA: WeaponData = {
    ascensionPhases: [{ attributeLines: [], coinCost: 0, costItems: [], maxLevel: 20, requiredPlayerLevel: 0 }],
    baseExp: 0,
    descriptionTextHash: "9",
    destroyReturnMaterial: 0,
    destroyReturnMaterialCount: 0,
    destroyRule: DestroyRule.None,
    growAttributes: [{ attribute: Attribute.BaseAttack, base: 100, curve: "curve" }],
    id: 1,
    nameTextId: "1",
    passiveNameTextId: "",
    passiveRankAttributeLines: [],
    passiveRankDescriptionTextIds: [],
    passiveRankParams: [],
    rarity: 4,
    refinementCosts: [],
    refinementMaterialId: 0,
    weaponType: WeaponType.Sword,
  };
  const WEAPON: Weapon = { ascension: 0, experience: 0, id: WEAPON_DATA.id, level: 1, refinement: 1 };
  const GROW_CURVE_MAP = new Map([["curve", [1]]]);
  const NAME_TEXT = { "9": "A sword for exorcising demons." };

  test("draws the weapon's description from the names by its text hash", () => {
    expect.hasAssertions();

    expect(getWeaponDetails(WEAPON, WEAPON_DATA, GROW_CURVE_MAP, ENGLISH_GAME_TEXT, NAME_TEXT).description).toBe(
      "A sword for exorcising demons.",
    );
  });

  test("stays empty for a record with no description hash, or a hash the names do not hold yet", () => {
    expect.hasAssertions();

    expect(
      getWeaponDetails(
        WEAPON,
        { ...WEAPON_DATA, descriptionTextHash: "" },
        GROW_CURVE_MAP,
        ENGLISH_GAME_TEXT,
        NAME_TEXT,
      ).description,
    ).toBe("");
    expect(
      getWeaponDetails(
        WEAPON,
        { ...WEAPON_DATA, descriptionTextHash: "10" },
        GROW_CURVE_MAP,
        ENGLISH_GAME_TEXT,
        NAME_TEXT,
      ).description,
    ).toBe("");
  });
});
