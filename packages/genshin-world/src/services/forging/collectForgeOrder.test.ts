import type { ForgeOrder } from "#src/models/forging/ForgeOrder";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { ForgeRecipeKind } from "#src/models/forging/ForgeRecipeKind";
import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { collectForgeOrder } from "#src/services/forging/collectForgeOrder";
import { ADVENTURE_EXP_ITEM_ID, FORGE_ENHANCEMENT_TYPE } from "#src/services/forging/constants";
import { createEnhancementRecipe } from "#src/services/forging/createEnhancementRecipe.test";
import {
  EMPTY_WALLET,
  WEAPON_START_ASCENSION,
  WEAPON_START_EXPERIENCE,
  WEAPON_START_REFINEMENT,
} from "#src/services/inventory/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { itemRooms } from "#src/store/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test } from "vitest";

describe(collectForgeOrder, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const UNIT_SECONDS = 6;
  const RESULT_ID = 104_012;
  const recipe = createEnhancementRecipe();
  const resultDefinition = createMaterialDefinition(RESULT_ID);
  const names: Readonly<Record<string, string>> = { "1": "Fine Enhancement Ore", "2": "Enhancement Ore" };
  const materialData: MaterialData = {
    id: RESULT_ID,
    materialType: MaterialType.Exchange,
    nameTextId: "1",
    rank: 0,
    rarity: 0,
    stackLimit: 99,
  };
  const materialDataMap = new Map([[RESULT_ID, materialData]]);
  const emptyInventory = { items: [] as InventoryItem[], nextId: 1, quickSwapItemIds: [] };
  const order = (count: number): ForgeOrder => ({
    count,
    queueId: 1,
    recipeId: recipe.id,
    startedAt: EPOCH,
    unitSeconds: UNIT_SECONDS,
  });
  const weapons = new Map<number, Pick<ItemDefinition, "name"> & WeaponData>();
  const collectArguments = {
    inventory: emptyInventory,
    itemRooms,
    materialDataMap,
    names,
    random: () => 0,
    talents: [],
    wallet: EMPTY_WALLET,
    weapons,
  };

  test("should take in the units done by now and leave the rest queued from where they stopped", () => {
    expect.hasAssertions();

    const result = collectForgeOrder(recipe, order(3), {
      ...collectArguments,
      now: EPOCH.add({ seconds: 2 * UNIT_SECONDS + UNIT_SECONDS / 2 }),
    });

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(2);
    expect(result.order?.count).toBe(1);
    expect(result.order?.startedAt.equals(EPOCH.add({ seconds: 2 * UNIT_SECONDS }))).toBe(true);
  });

  test("should free the queue once every unit is taken in", () => {
    expect.hasAssertions();

    const result = collectForgeOrder(recipe, order(2), {
      ...collectArguments,
      now: EPOCH.add({ seconds: 2 * UNIT_SECONDS }),
    });

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(2);
    expect(result.order).toBeUndefined();
  });

  test("should collect nothing before the first unit is done", () => {
    expect.hasAssertions();

    const queued = order(2);
    const result = collectForgeOrder(recipe, queued, {
      ...collectArguments,
      now: EPOCH.add({ seconds: UNIT_SECONDS - 1 }),
    });

    expect(result.inventory.items).toStrictEqual([]);
    expect(result.order).toStrictEqual(queued);
  });

  test("should double a unit's result where a talent's extra chance rolls under it", () => {
    expect.hasAssertions();

    const talents = [{ forgeType: FORGE_ENHANCEMENT_TYPE, kind: ForgeTalentKind.ExtraResult, ratio: 0.2 }];
    const result = collectForgeOrder(recipe, order(2), {
      ...collectArguments,
      now: EPOCH.add({ seconds: 2 * UNIT_SECONDS }),
      random: () => 0.1,
      talents,
    });

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(4);
  });

  test("should take a virtual result out of the bag as Adventure EXP", () => {
    expect.hasAssertions();

    const expRecipe = {
      ...recipe,
      results: [
        { count: 1, itemId: RESULT_ID, weight: 1 },
        { count: 100, itemId: ADVENTURE_EXP_ITEM_ID, weight: 1 },
      ],
    };
    const result = collectForgeOrder(expRecipe, order(2), {
      ...collectArguments,
      now: EPOCH.add({ seconds: 2 * UNIT_SECONDS }),
      random: () => 0.75,
    });

    expect(result.adventureExp).toBe(200);
    expect(result.inventory.items).toStrictEqual([]);
  });

  test("obtaining a finished order gives its item and Adventure EXP", () => {
    expect.hasAssertions();

    const ORE_ID = 104_011;
    const oreData: MaterialData = {
      id: ORE_ID,
      materialType: MaterialType.Exchange,
      nameTextId: "2",
      rank: 1,
      rarity: 1,
      stackLimit: 99_999,
    };
    const oreRecipe = {
      ...recipe,
      results: [
        { count: 1, itemId: ORE_ID, weight: 1 },
        { count: 100, itemId: ADVENTURE_EXP_ITEM_ID, weight: 1 },
      ],
    };
    // The first unit rolls the ore and the second the Adventure EXP, each unit's extra-result roll after its own
    const rolls = [0, 0, 0.99, 0.99];
    const result = collectForgeOrder(oreRecipe, order(2), {
      ...collectArguments,
      materialDataMap: new Map([...materialDataMap, [ORE_ID, oreData]]),
      now: EPOCH.add({ seconds: 2 * UNIT_SECONDS }),
      random: () => rolls.shift() ?? 0,
    });

    expect({ adventureExp: result.adventureExp, items: result.inventory.items, order: result.order }).toStrictEqual({
      adventureExp: 100,
      items: [
        {
          definition: {
            category: ItemCategory.Material,
            id: ORE_ID,
            name: names["2"],
            rank: 1,
            rarity: 1,
            stackLimit: 99_999,
          },
          id: 1,
          quantity: 1,
        },
      ],
      order: undefined,
    });
  });

  test("should take in the done units the bag has room for and hold the first it has none for with those behind it", () => {
    expect.hasAssertions();

    const fullDefinition = { ...resultDefinition, stackLimit: 3 };
    const result = collectForgeOrder(recipe, order(3), {
      ...collectArguments,
      materialDataMap: new Map([[RESULT_ID, { ...materialData, stackLimit: 3 }]]),
      inventory: { items: [{ definition: fullDefinition, id: 1, quantity: 1 }], nextId: 2, quickSwapItemIds: [] },
      now: EPOCH.add({ seconds: 3 * UNIT_SECONDS }),
    });

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(3);
    expect(result.order?.count).toBe(1);
    expect(result.order?.startedAt.equals(EPOCH.add({ seconds: 2 * UNIT_SECONDS }))).toBe(true);
  });

  test("should grant a weapon result as a weapon in the bag", () => {
    expect.hasAssertions();

    const WEAPON_ID = 11_406;
    const ORE_ID = 104_011;
    const weaponData: WeaponData = {
      ascensionPhases: [],
      baseExp: 0,
      descriptionTextHash: "",
      destroyReturnMaterial: ORE_ID,
      destroyReturnMaterialCount: 1,
      destroyRule: DestroyRule.ReturnMaterial,
      growAttributes: [],
      id: WEAPON_ID,
      nameTextId: "",
      passiveNameTextId: "",
      passiveRankAttributeLines: [],
      passiveRankDescriptionTextIds: [],
      passiveRankParams: [],
      rarity: 1,
      refinementCosts: [],
      refinementMaterialId: 0,
      weaponType: WeaponType.Sword,
    };
    const weaponRecipe: ForgeRecipe = {
      ...recipe,
      kind: ForgeRecipeKind.Weapon,
      results: [{ count: 1, itemId: WEAPON_ID, weight: 1 }],
    };
    const result = collectForgeOrder(weaponRecipe, order(1), {
      ...collectArguments,
      now: EPOCH.add({ seconds: UNIT_SECONDS }),
      weapons: new Map([[WEAPON_ID, { ...weaponData, name: "Dull Blade" }]]),
    });

    expect(result.inventory.items).toStrictEqual([
      {
        ascension: WEAPON_START_ASCENSION,
        definition: {
          category: ItemCategory.Weapon,
          destroyReturnMaterial: ORE_ID,
          destroyReturnMaterialCount: 1,
          destroyRule: DestroyRule.ReturnMaterial,
          id: WEAPON_ID,
          name: "Dull Blade",
          rank: 0,
          rarity: 1,
          stackLimit: 1,
        },
        experience: WEAPON_START_EXPERIENCE,
        id: 1,
        level: 1,
        quantity: 1,
        refinement: WEAPON_START_REFINEMENT,
      },
    ]);
  });
});
