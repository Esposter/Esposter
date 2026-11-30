import { createCookingRecipe } from "#src/services/cooking/createCookingRecipe.test";
import { listOpenCookingRecipes } from "#src/services/cooking/listOpenCookingRecipes";
import { describe, expect, test } from "vitest";

const createRecipe = (id: number, isDefaultUnlocked: boolean) =>
  createCookingRecipe({ id, ingredients: [], isDefaultUnlocked, specialties: [] });

describe(listOpenCookingRecipes, () => {
  test("the stove lists the dishes known from the start and the learned ones", () => {
    expect.hasAssertions();

    const knownFromStart = createRecipe(1, true);
    const learned = createRecipe(2, false);
    const unknown = createRecipe(3, false);

    expect(
      listOpenCookingRecipes([knownFromStart, learned, unknown], { learnedRecipeIds: [2], proficiencies: {} }),
    ).toStrictEqual([knownFromStart, learned]);
  });
});
