import { createFoodDefinition } from "#src/services/cooking/createFoodDefinition.test";
import { describe } from "vitest";

const INGREDIENT_ID = 100_011;

// A bag holding the one ingredient a cooking recipe takes, the count given
export const createIngredientInventory = (ingredientCount: number) => ({
  items: [{ definition: createFoodDefinition(INGREDIENT_ID), id: 1, quantity: ingredientCount }],
  nextId: 2,
  quickSwapItemIds: [],
});

describe.todo("createIngredientInventory");
