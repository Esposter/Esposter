import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import {
  INVENTORY_KIND_LIMIT,
  WEAPON_START_ASCENSION,
  WEAPON_START_EXPERIENCE,
  WEAPON_START_LEVEL,
  WEAPON_START_REFINEMENT,
} from "#src/services/inventory/constants";
import { itemRooms } from "#src/store/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { assert, describe, expect, test } from "vitest";

const createDefinition = (category: ItemCategory, id: number, stackLimit = 1): ItemDefinition => ({
  category,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe(addInventoryItem, () => {
  const emptyInventory: Inventory = { items: [], nextId: 0, quickSwapItemIds: [] };
  const QUICK_SWAP_ITEM_ID = 9;
  const material = createDefinition(ItemCategory.Material, 0, 9999);

  // The bag's quick swap slots are the bag's own, so taking an item in keeps them as they are
  test("taking an item into the bag keeps the quick swap slots", () => {
    expect.hasAssertions();

    const inventory: Inventory = { items: [], nextId: 0, quickSwapItemIds: [QUICK_SWAP_ITEM_ID] };

    expect(addInventoryItem(inventory, material, 1, itemRooms).inventory.quickSwapItemIds).toStrictEqual([
      QUICK_SWAP_ITEM_ID,
    ]);
  });

  // Most items stack to their own limit, under the save's ceiling in `MAX_ITEM_QUANTITY`, so a pick up is clamped by
  // The item's own limit
  test("fills a stack to its item's limit of 9,999 and refuses the 10,000th", () => {
    expect.hasAssertions();

    const { inventory } = addInventoryItem(emptyInventory, material, 9998, itemRooms);

    expect(addInventoryItem(inventory, material, 2, itemRooms)).toStrictEqual({
      inventory: { items: [{ definition: material, id: 0, quantity: 9999 }], nextId: 1, quickSwapItemIds: [] },
      overflow: 1,
    });
  });

  test("takes each weapon in as an entry of its own at its starting state", () => {
    expect.hasAssertions();

    const weapon = createDefinition(ItemCategory.Weapon, 0);

    expect(addInventoryItem(emptyInventory, weapon, 2, itemRooms)).toStrictEqual({
      inventory: {
        items: [
          {
            ascension: WEAPON_START_ASCENSION,
            definition: weapon,
            experience: WEAPON_START_EXPERIENCE,
            id: 0,
            level: WEAPON_START_LEVEL,
            quantity: 1,
            refinement: WEAPON_START_REFINEMENT,
          },
          {
            ascension: WEAPON_START_ASCENSION,
            definition: weapon,
            experience: WEAPON_START_EXPERIENCE,
            id: 1,
            level: WEAPON_START_LEVEL,
            quantity: 1,
            refinement: WEAPON_START_REFINEMENT,
          },
        ],
        nextId: 2,
        quickSwapItemIds: [],
      },
      overflow: 0,
    });
  });

  test("refuses an artifact, which the bag takes in only as the artifact it was rolled as", () => {
    expect.hasAssertions();

    expect(() =>
      addInventoryItem(emptyInventory, createDefinition(ItemCategory.Artifact, 1), 1, itemRooms),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: addInventoryItem, takes an artifact only as its rolled one]`,
    );
  });

  test.each([ItemCategory.Weapon, ItemCategory.Furnishing])(
    "takes no more %s pieces than the tab's room",
    (category) => {
      expect.hasAssertions();

      const room = itemRooms[category];
      assert.exists(room);
      const definition = createDefinition(category, 0, room);
      const { inventory } = addInventoryItem(emptyInventory, definition, room - 1, itemRooms);

      expect(addInventoryItem(inventory, definition, 2, itemRooms).overflow).toBe(1);
    },
  );

  test("opens no new kind once the bag holds its limit of kinds", () => {
    expect.hasAssertions();

    const items = Array.from({ length: INVENTORY_KIND_LIMIT }, (_value, index) => ({
      definition: createDefinition(ItemCategory.Material, index),
      id: index,
      quantity: 1,
    }));
    const inventory: Inventory = { items, nextId: INVENTORY_KIND_LIMIT, quickSwapItemIds: [] };

    expect(
      addInventoryItem(inventory, createDefinition(ItemCategory.Material, INVENTORY_KIND_LIMIT), 1, itemRooms),
    ).toStrictEqual({ inventory, overflow: 1 });
  });
});
