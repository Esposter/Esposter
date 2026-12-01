import { createCookingRecipe } from "#src/services/cooking/createCookingRecipe.test";
import { learnCookingRecipe } from "#src/services/cooking/learnCookingRecipe";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { describe, expect, test } from "vitest";

describe(learnCookingRecipe, () => {
  const INSTRUCTION_ID = 109_101;
  const OTHER_ITEM_ID = 109_102;
  const recipe = createCookingRecipe({ isDefaultUnlocked: false, maxProficiency: 5, unlockItemIds: [INSTRUCTION_ID] });
  const progress = { learnedRecipeIds: [], proficiencies: {} };
  const inventory = {
    items: [{ definition: createMaterialDefinition(INSTRUCTION_ID), id: 1, quantity: 1 }],
    nextId: 2,
    quickSwapItemIds: [],
  };

  test("should take the instruction from the bag and record the dish as learned", () => {
    expect.hasAssertions();

    const result = learnCookingRecipe(recipe, INSTRUCTION_ID, { inventory, progress });

    expect(countInventoryItem(result?.inventory.items ?? [], INSTRUCTION_ID)).toBe(0);
    expect(result?.progress.learnedRecipeIds).toStrictEqual([recipe.id]);
  });

  test("should be refused for an item that is not one of the dish's instructions", () => {
    expect.hasAssertions();

    expect(
      learnCookingRecipe(recipe, OTHER_ITEM_ID, {
        inventory: {
          items: [{ definition: createMaterialDefinition(OTHER_ITEM_ID), id: 1, quantity: 1 }],
          nextId: 2,
          quickSwapItemIds: [],
        },
        progress,
      }),
    ).toBeUndefined();
  });

  test("should be refused for a dish already learned", () => {
    expect.hasAssertions();

    expect(
      learnCookingRecipe(recipe, INSTRUCTION_ID, {
        inventory,
        progress: { learnedRecipeIds: [recipe.id], proficiencies: {} },
      }),
    ).toBeUndefined();
  });
});
