import type { CraftingRecipe } from "#src/models/crafting/CraftingRecipe";

import { craftingRecipeSchema } from "#src/models/crafting/CraftingRecipe";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The bench's recipes `pnpm -C scripts genshin:assets crafting` publishes
export const readCraftingRecipes = (gameDataBaseUrl: string): Promise<CraftingRecipe[]> =>
  readGameData(gameDataBaseUrl, "crafting/recipes", z.array(craftingRecipeSchema));
