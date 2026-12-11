import type { CookingRecipe } from "#src/models/cooking/CookingRecipe";

import { CookingFoodType } from "#src/models/cooking/CookingFoodType";
import { CookingQuality } from "#src/models/cooking/CookingQuality";
import { describe } from "vitest";

// The one ingredient a default recipe takes, which a bag holds for the recipe to be cooked from
export const COOKING_INGREDIENT_ID = 100_011;

// A dish known from the start, made of one ingredient, with a special dish for one character at its chances
export const createCookingRecipe = (overrides: Partial<CookingRecipe> = {}): CookingRecipe => ({
  foodType: CookingFoodType.Heal,
  id: 1001,
  ingredients: [{ count: 1, id: COOKING_INGREDIENT_ID }],
  isDefaultUnlocked: true,
  maxProficiency: 2,
  nameTextId: "nameTextId",
  qteParam: [0.5, 0.4],
  rankLevel: 1,
  resultItemIds: {
    [CookingQuality.Delicious]: 108_013,
    [CookingQuality.Regular]: 108_012,
    [CookingQuality.Suspicious]: 108_011,
  },
  specialties: [
    {
      avatarId: 10_001,
      chances: { [CookingQuality.Delicious]: 20, [CookingQuality.Regular]: 15, [CookingQuality.Suspicious]: 10 },
      itemId: 108_014,
    },
  ],
  unlockItemIds: [],
  ...overrides,
});

describe.todo("createCookingRecipe");
