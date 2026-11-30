import type { HomeBlueprint } from "#src/models/home/HomeBlueprint";

import { homeBlueprintSchema } from "#src/models/home/HomeBlueprint";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The furnishings Tubby makes `pnpm -C scripts genshin:assets home` publishes
export const readHomeBlueprints = (gameDataBaseUrl: string): Promise<HomeBlueprint[]> =>
  readGameData(gameDataBaseUrl, "home/blueprints", z.array(homeBlueprintSchema));
