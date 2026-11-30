import type { CraftingBenchPlace } from "#src/models/crafting/CraftingBenchPlace";

import { craftingBenchPlaceSchema } from "#src/models/crafting/CraftingBenchPlace";
import { readGameData } from "#src/services/data/readGameData";

// Mondstadt's crafting bench place `pnpm -C scripts genshin:assets crafting` publishes
export const readMondstadtCraftingBenchPlace = (gameDataBaseUrl: string): Promise<CraftingBenchPlace> =>
  readGameData(gameDataBaseUrl, "craftingBenchPlaces/mondstadt", craftingBenchPlaceSchema);
