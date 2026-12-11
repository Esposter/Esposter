import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { readGameData } from "#src/services/data/readGameData";
import { createUniqueArraySchema } from "@esposter/shared";

// A region's places as `genshin:assets` publishes them, fetched by the key the lock holds for the region from the
// Hosted game data and checked against their schema as they arrive, with each place's id unique
export const readRegionPlaces = <TPlace extends { id: string }>(
  gameDataBaseUrl: string,
  key: GameDataKey,
  placeSchema: z.ZodType<TPlace>,
): Promise<TPlace[]> => readGameData(gameDataBaseUrl, key, createUniqueArraySchema(placeSchema, "id"));
