import { CookingFoodType } from "#src/models/cooking/CookingFoodType";
import { CookingTalentEffect } from "#src/models/cooking/CookingTalentEffect";
import { autoCookRecipe } from "#src/services/cooking/autoCookRecipe";
import { COOKING_BATCH_LIMIT } from "#src/services/cooking/constants";
import { COOKING_INGREDIENT_ID } from "#src/services/cooking/constants.test";
import { createCookingRecipe } from "#src/services/cooking/createCookingRecipe.test";
import { createFoodDefinition } from "#src/services/cooking/createFoodDefinition.test";
import { createIngredientInventory } from "#src/services/cooking/createIngredientInventory.test";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { describe, expect, test } from "vitest";

describe(autoCookRecipe, () => {
  const AVATAR_ID = 10_001;
  const DELICIOUS_ITEM_ID = 108_013;
  const SPECIAL_ITEM_ID = 108_014;
  const provenProgress = { learnedRecipeIds: [], proficiencies: { 1001: 2 } };

  test("should be refused while the dish's proficiency is not full", () => {
    expect.hasAssertions();

    const recipe = createCookingRecipe();

    expect(
      autoCookRecipe(recipe, {
        avatarId: AVATAR_ID,
        getDefinition: createFoodDefinition,
        inventory: createIngredientInventory(3),
        itemRooms,
        progress: { learnedRecipeIds: [], proficiencies: { 1001: 1 } },
        random: () => 0.99,
      }),
    ).toBeUndefined();
  });

  test("should be refused where the bag holds too few of an ingredient the dish names twice", () => {
    expect.hasAssertions();

    expect(
      autoCookRecipe(
        {
          ...createCookingRecipe(),
          ingredients: [
            { count: 1, id: COOKING_INGREDIENT_ID },
            { count: 1, id: COOKING_INGREDIENT_ID },
          ],
        },
        {
          avatarId: AVATAR_ID,
          getDefinition: createFoodDefinition,
          inventory: createIngredientInventory(1),
          itemRooms,
          progress: provenProgress,
          random: () => 0.99,
        },
      ),
    ).toBeUndefined();
  });

  test("should make as many Delicious dishes as the ingredients allow, up to the batch limit", () => {
    expect.hasAssertions();

    const result = autoCookRecipe(createCookingRecipe(), {
      avatarId: AVATAR_ID,
      getDefinition: createFoodDefinition,
      inventory: createIngredientInventory(COOKING_BATCH_LIMIT + 5),
      itemRooms,
      progress: provenProgress,
      random: () => 0.99,
    });

    expect(countInventoryItem(result?.items ?? [], DELICIOUS_ITEM_ID)).toBe(COOKING_BATCH_LIMIT);
    expect(countInventoryItem(result?.items ?? [], COOKING_INGREDIENT_ID)).toBe(5);
  });

  test("should make the character's special dish for every roll under its chance", () => {
    expect.hasAssertions();

    const result = autoCookRecipe(createCookingRecipe(), {
      avatarId: AVATAR_ID,
      getDefinition: createFoodDefinition,
      inventory: createIngredientInventory(3),
      itemRooms,
      progress: provenProgress,
      random: () => 0,
    });

    expect(countInventoryItem(result?.items ?? [], SPECIAL_ITEM_ID)).toBe(3);
  });

  test("auto cook draws the talent once for each dish", () => {
    expect.hasAssertions();

    const rolls = [0.5, 0.05, 0.5, 0.5];

    const result = autoCookRecipe(createCookingRecipe(), {
      avatarId: AVATAR_ID,
      getDefinition: createFoodDefinition,
      inventory: createIngredientInventory(2),
      itemRooms,
      progress: provenProgress,
      random: () => rolls.shift() ?? 0.5,
      talent: { chance: 12, effect: CookingTalentEffect.DoubleProduct, foodTypes: [CookingFoodType.Heal] },
    });

    expect(countInventoryItem(result?.items ?? [], DELICIOUS_ITEM_ID)).toBe(3);
  });
});
