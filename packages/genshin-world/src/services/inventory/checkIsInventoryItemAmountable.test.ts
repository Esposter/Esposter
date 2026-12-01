import type { DishUse } from "#src/models/cooking/DishUse";
import type { InventoryItem } from "#src/models/inventory/InventoryItem";

import { Attribute } from "#src/models/character/Attribute";
import { DishTarget } from "#src/models/cooking/DishTarget";
import { createFoodDefinition } from "#src/services/cooking/createFoodDefinition.test";
import { checkIsInventoryItemAmountable } from "#src/services/inventory/checkIsInventoryItemAmountable";
import { DISH_ID } from "#src/services/inventory/constants.test";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test } from "vitest";

describe(checkIsInventoryItemAmountable, () => {
  const healDishUse: DishUse = { heal: { flat: 0, healthShare: 0 }, target: DishTarget.Selected };
  const food: InventoryItem = { definition: createFoodDefinition(DISH_ID), id: 1, quantity: 1 };

  test.each<[string, DishUse, boolean]>([
    ["a food whose dish heals takes an amount", healDishUse, true],
    ["a food whose dish revives takes an amount", { revive: { flat: 0 }, target: DishTarget.Selected }, true],
    [
      "a food whose dish gives a bonus only takes no amount",
      {
        bonus: { attributes: [{ amount: 0, attribute: Attribute.Attack }], seconds: 0, source: "" },
        target: DishTarget.Selected,
      },
      false,
    ],
  ])("%s", (_title, dishUse, isAmountable) => {
    expect.hasAssertions();

    expect(checkIsInventoryItemAmountable(food, new Map([[DISH_ID, dishUse]]))).toBe(isAmountable);
  });

  test("an entry that is not a food takes no amount", () => {
    expect.hasAssertions();

    const material: InventoryItem = { ...food, definition: { ...food.definition, category: ItemCategory.Material } };

    expect(checkIsInventoryItemAmountable(material, new Map([[DISH_ID, healDishUse]]))).toBe(false);
  });
});
