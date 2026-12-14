import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { Attribute } from "#src/models/character/Attribute";
import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { WEAPON_DEFINITION } from "#src/services/inventory/constants.test";
import { createItemDefinition } from "#src/services/inventory/createItemDefinition.test";
import { getBagWeaponDetails } from "#src/services/inventory/getBagWeaponDetails";
import { ItemCategory } from "genshin-interface";
import { ENGLISH_GAME_TEXT, fillGameTextValues, GameTextKey } from "genshin-text";
import { describe, expect, test } from "vitest";

describe(getBagWeaponDetails, () => {
  // A synthetic weapon: its base ATK and secondary attribute grow along one curve, which doubles from level one to two,
  // Its passive names its ranks' texts by text id, so the held rank is the second
  const WEAPON_DATA: WeaponData = {
    ascensionPhases: [{ attributeLines: [], coinCost: 0, costItems: [], maxLevel: 20, requiredPlayerLevel: 0 }],
    baseExp: 0,
    descriptionTextHash: "",
    destroyReturnMaterial: 0,
    destroyReturnMaterialCount: 0,
    destroyRule: DestroyRule.None,
    growAttributes: [
      { attribute: Attribute.BaseAttack, base: 100, curve: "curve" },
      { attribute: Attribute.CriticalRate, base: 0.1, curve: "curve" },
    ],
    id: WEAPON_DEFINITION.id,
    nameTextId: "1",
    passiveNameTextId: "3",
    passiveRankAttributeLines: [[], []],
    passiveRankDescriptionTextIds: ["4", "5"],
    passiveRankParams: [[], []],
    rarity: 4,
    refinementCosts: [500],
    refinementMaterialId: 0,
    weaponType: WeaponType.Sword,
  };
  const weaponDataMap = new Map([[WEAPON_DATA.id, WEAPON_DATA]]);
  const growCurveMap = new Map([["curve", [1, 2]]]);
  // The held rank's text carries a colour tag, as the names record keeps it, so its description is split into runs
  const nameText = { "3": "c", "4": "a", "5": "b<color=#80FFD7FF>c</color>" };

  test("draws each weapon's details as its weapon screen reads them", () => {
    expect.hasAssertions();

    const items: InventoryItem[] = [
      { ascension: 0, definition: WEAPON_DEFINITION, experience: 0, id: 0, level: 2, quantity: 1, refinement: 2 },
    ];

    // The weapon's record holds no description hash, so its description stays empty
    expect(getBagWeaponDetails(items, weaponDataMap, growCurveMap, ENGLISH_GAME_TEXT, nameText)).toStrictEqual({
      "0": {
        ascension: 0,
        baseAttack: { label: ENGLISH_GAME_TEXT[GameTextKey.AttributeBaseAttack], value: "200" },
        description: "",
        kind: ENGLISH_GAME_TEXT[GameTextKey.WeaponTypeSword],
        levelText: fillGameTextValues(ENGLISH_GAME_TEXT[GameTextKey.LevelFormat], "2/20"),
        passiveDescription: [
          { color: "", text: "b" },
          { color: "#80FFD7FF", text: "c" },
        ],
        passiveName: "c",
        refinement: 2,
        refinementText: fillGameTextValues(ENGLISH_GAME_TEXT[GameTextKey.WeaponRefinementRankLabel], 2),
        secondaryStat: { label: ENGLISH_GAME_TEXT[GameTextKey.AttributeCriticalRate], value: "20.0%" },
      },
    });
  });

  test("leaves out entries that are no weapon and weapons with no game data", () => {
    expect.hasAssertions();

    const items: InventoryItem[] = [
      { definition: createItemDefinition(ItemCategory.Material, 2, 9), id: 0, quantity: 3 },
      {
        ascension: 0,
        definition: { ...WEAPON_DEFINITION, id: 3 },
        experience: 0,
        id: 1,
        level: 2,
        quantity: 1,
        refinement: 2,
      },
    ];

    expect(getBagWeaponDetails(items, weaponDataMap, growCurveMap, ENGLISH_GAME_TEXT, nameText)).toStrictEqual({});
  });
});
