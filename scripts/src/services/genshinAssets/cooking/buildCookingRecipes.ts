import type { CookingRecipe } from "genshin-world";

import { GameDataset } from "genshin-world/definitions";

// Written as the recipes record of the cooking dataset, the dishes read sorted by id
export const buildCookingRecipes = (recipes: CookingRecipe[]): Record<string, unknown> => ({
  [`${GameDataset.Cooking}/recipes`]: recipes,
});
