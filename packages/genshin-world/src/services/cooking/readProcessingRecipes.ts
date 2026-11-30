import type { ProcessingRecipe } from "#src/models/cooking/ProcessingRecipe";

import { processingRecipeSchema } from "#src/models/cooking/ProcessingRecipe";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The processings `pnpm -C scripts genshin:assets cooking` publishes
export const readProcessingRecipes = (gameDataBaseUrl: string): Promise<ProcessingRecipe[]> =>
  readGameData(gameDataBaseUrl, "cooking/processing", z.array(processingRecipeSchema));
