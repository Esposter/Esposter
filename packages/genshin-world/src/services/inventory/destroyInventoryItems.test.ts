import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { MaterialData } from "#src/models/inventory/MaterialData";

import { englishNameText } from "#parity/englishNameText";
import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { Currency } from "#src/models/inventory/Currency";
import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { ROLLED_ARTIFACT } from "#src/services/inventory/constants.test";
import { destroyInventoryItems } from "#src/services/inventory/destroyInventoryItems";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { readMaterialDataMap } from "#src/services/inventory/readMaterialDataMap";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test } from "vitest";

const materialDataMap = await readMaterialDataMap(GAME_DATA_LOCAL_BASE_URL);

describe(destroyInventoryItems, () => {
  const ORE_ID = 104_011;
  const MORA_ID = 202;
  const ORE_STACK_LIMIT = 99_999;
  const APPLE_ID = 100_001;
  const APPLE_NAME_TEXT_ID = "2483588484";

  const createWeapon = (id: number, rarity: number, destroyRule: DestroyRule): InventoryItem => ({
    definition: {
      category: ItemCategory.Weapon,
      destroyReturnMaterial: destroyRule === DestroyRule.ReturnMaterial ? ORE_ID : 0,
      destroyReturnMaterialCount: destroyRule === DestroyRule.ReturnMaterial ? rarity : 0,
      destroyRule,
      id: 11_101,
      name: "",
      rank: 0,
      rarity,
      stackLimit: 1,
    },
    id,
    level: 1,
    quantity: 1,
  });

  test.each([1, 2])(
    "destroys a 3-star weapon and returns its enhancement ore into the bag once, however often it is chosen (%i)",
    (chosenCount) => {
      expect.hasAssertions();

      const weapon = createWeapon(0, 3, DestroyRule.ReturnMaterial);

      expect(
        destroyInventoryItems(
          { items: [weapon], nextId: 1, quickSwapItemIds: [] },
          EMPTY_WALLET,
          Array.from({ length: chosenCount }, () => weapon.id),
          englishNameText,
          materialDataMap,
          itemRooms,
        ),
      ).toStrictEqual({
        inventory: {
          items: [{ definition: getItemDefinition(ORE_ID, englishNameText, materialDataMap), id: 1, quantity: 3 }],
          nextId: 2,
          quickSwapItemIds: [],
        },
        wallet: EMPTY_WALLET,
      });
    },
  );

  const artifact: InventoryItem = {
    artifact: ROLLED_ARTIFACT,
    definition: {
      category: ItemCategory.Artifact,
      destroyReturnMaterial: MORA_ID,
      destroyReturnMaterialCount: 420,
      destroyRule: DestroyRule.ReturnMaterial,
      id: ROLLED_ARTIFACT.itemId,
      name: "",
      rank: 0,
      rarity: 1,
      stackLimit: 1,
    },
    id: 0,
    quantity: 1,
  };

  test("a locked artifact prevents the entire selection from being destroyed", () => {
    expect.hasAssertions();

    const locked = { ...artifact, artifact: { ...ROLLED_ARTIFACT, isLocked: true }, id: 1 };
    const inventory = { items: [artifact, locked], nextId: 2, quickSwapItemIds: [] };

    expect(() =>
      destroyInventoryItems(
        inventory,
        EMPTY_WALLET,
        [artifact.id, locked.id],
        englishNameText,
        materialDataMap,
        itemRooms,
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Delete, name: getDestroyableItem, 1]`,
    );
  });

  test("returns Mora into the wallet rather than the bag", () => {
    expect.hasAssertions();

    expect(
      destroyInventoryItems(
        { items: [artifact], nextId: 1, quickSwapItemIds: [] },
        EMPTY_WALLET,
        [artifact.id],
        englishNameText,
        materialDataMap,
        itemRooms,
      ),
    ).toStrictEqual({
      inventory: { items: [], nextId: 1, quickSwapItemIds: [] },
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: 420 },
    });
  });

  test("refuses the whole destruction when a chosen weapon is 4-star, which its rule never destroys", () => {
    expect.hasAssertions();

    const weapon = createWeapon(0, 3, DestroyRule.ReturnMaterial);
    const fourStarWeapon = createWeapon(1, 4, DestroyRule.None);

    expect(() =>
      destroyInventoryItems(
        { items: [weapon, fourStarWeapon], nextId: 2, quickSwapItemIds: [] },
        EMPTY_WALLET,
        [weapon.id, fourStarWeapon.id],
        englishNameText,
        materialDataMap,
        itemRooms,
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Delete, name: getDestroyableItem, 1]`,
    );
  });

  test("refuses the destruction, leaving nothing destroyed, when a full ore stack cannot take the returned ore", () => {
    expect.hasAssertions();

    const weapon = createWeapon(0, 3, DestroyRule.ReturnMaterial);
    const fullOreStack: InventoryItem = {
      definition: getItemDefinition(ORE_ID, englishNameText, materialDataMap),
      id: 1,
      quantity: ORE_STACK_LIMIT,
    };
    const inventory = { items: [weapon, fullOreStack], nextId: 2, quickSwapItemIds: [] };

    expect(
      destroyInventoryItems(inventory, EMPTY_WALLET, [weapon.id], englishNameText, materialDataMap, itemRooms),
    ).toBeUndefined();
    expect(inventory.items).toStrictEqual([weapon, fullOreStack]);
  });

  test("destroys a material whose rule returns materials, and returns none", () => {
    expect.hasAssertions();

    const appleData: MaterialData = {
      destroyRule: DestroyRule.ReturnMaterial,
      id: APPLE_ID,
      materialType: MaterialType.NoticeAddHp,
      nameTextId: APPLE_NAME_TEXT_ID,
      rank: 0,
      rarity: 0,
      stackLimit: 1,
    };
    const apple: InventoryItem = {
      definition: getItemDefinition(APPLE_ID, englishNameText, new Map([[APPLE_ID, appleData]])),
      id: 0,
      quantity: 1,
    };

    expect(
      destroyInventoryItems(
        { items: [apple], nextId: 1, quickSwapItemIds: [] },
        EMPTY_WALLET,
        [apple.id],
        englishNameText,
        materialDataMap,
        itemRooms,
      ),
    ).toStrictEqual({ inventory: { items: [], nextId: 1, quickSwapItemIds: [] }, wallet: EMPTY_WALLET });
  });
});
