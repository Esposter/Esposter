import { COOKING_INGREDIENT_ID } from "#src/services/cooking/createCookingRecipe.test";
import { createFoodDefinition } from "#src/services/cooking/createFoodDefinition.test";
import { describe } from "vitest";

// A bag holding the one ingredient a cooking recipe takes, the count given
export const createIngredientInventory = (ingredientCount: number) => ({
  items: [{ definition: createFoodDefinition(COOKING_INGREDIENT_ID), id: 1, quantity: ingredientCount }],
  nextId: 2,
  quickSwapItemIds: [],
});

describe.todo("createIngredientInventory");
