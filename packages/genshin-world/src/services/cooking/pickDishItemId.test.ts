import { CookingQuality } from "#src/models/cooking/CookingQuality";
import { createCookingRecipe } from "#src/services/cooking/createCookingRecipe.test";
import { pickDishItemId } from "#src/services/cooking/pickDishItemId";
import { describe, expect, test } from "vitest";

describe(pickDishItemId, () => {
  const AVATAR_ID = 10_001;
  const OTHER_AVATAR_ID = 10_002;
  const SPECIAL_ITEM_ID = 108_014;
  const RESULT_ITEM_ID = 108_013;
  const recipe = createCookingRecipe({ maxProficiency: 5 });

  test("should make the special dish when the roll falls under the character's chance for the quality", () => {
    expect.hasAssertions();

    expect(pickDishItemId(recipe, CookingQuality.Delicious, AVATAR_ID, 0.19)).toBe(SPECIAL_ITEM_ID);
  });

  test("should make the quality's own result when the roll reaches the chance", () => {
    expect.hasAssertions();

    expect(pickDishItemId(recipe, CookingQuality.Delicious, AVATAR_ID, 0.2)).toBe(RESULT_ITEM_ID);
  });

  test("should make the quality's own result for a character with no special dish here", () => {
    expect.hasAssertions();

    expect(pickDishItemId(recipe, CookingQuality.Delicious, OTHER_AVATAR_ID, 0)).toBe(RESULT_ITEM_ID);
  });
});
