import { checkCanAutoCook } from "#src/services/cooking/checkCanAutoCook";
import { createCookingRecipe } from "#src/services/cooking/createCookingRecipe.test";
import { describe, expect, test } from "vitest";

describe(checkCanAutoCook, () => {
  const MAX_PROFICIENCY = 2;
  const recipe = createCookingRecipe({ ingredients: [], specialties: [] });
  const AVATAR_ID = 1;

  test("auto cook is offered at full proficiency", () => {
    expect.hasAssertions();

    expect(
      checkCanAutoCook(recipe, { learnedRecipeIds: [], proficiencies: { [recipe.id]: MAX_PROFICIENCY } }, AVATAR_ID),
    ).toBe(true);
  });

  test("auto cook is not offered before full proficiency", () => {
    expect.hasAssertions();

    expect(
      checkCanAutoCook(
        recipe,
        { learnedRecipeIds: [], proficiencies: { [recipe.id]: MAX_PROFICIENCY - 1 } },
        AVATAR_ID,
      ),
    ).toBe(false);
  });
});
