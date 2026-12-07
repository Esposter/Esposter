import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { weaponDataSchema } from "#src/models/weapon/WeaponData";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { describe, expect, test } from "vitest";

describe("weaponDataSchema", () => {
  const WEAPON_DATA = {
    ascensionPhases: [{ attributeLines: [], coinCost: 0, costItems: [], maxLevel: 20, requiredPlayerLevel: 0 }],
    baseExp: 1800,
    destroyReturnMaterial: 0,
    destroyReturnMaterialCount: 0,
    destroyRule: DestroyRule.None,
    growAttributes: [],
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

  test("should read a record published before it held a description hash as an empty one", () => {
    expect.hasAssertions();

    expect(weaponDataSchema.parse(WEAPON_DATA).descriptionTextHash).toBe("");
  });

  test("should keep the description hash a record holds", () => {
    expect.hasAssertions();

    expect(weaponDataSchema.parse({ ...WEAPON_DATA, descriptionTextHash: "111" }).descriptionTextHash).toBe("111");
  });
});
