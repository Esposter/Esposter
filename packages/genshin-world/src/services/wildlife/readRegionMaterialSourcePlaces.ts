import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";

import { materialSourcePlaceSchema } from "#src/models/wildlife/MaterialSourcePlace";
import { readGameData } from "#src/services/data/readGameData";
import { createUniqueArraySchema } from "@esposter/shared";

// A region's material sources as `genshin:assets materialSources` publishes them, fetched by the key the lock holds for
// The region once it comes within reach, and checked against their schema as they arrive, with each source's id unique
export const readRegionMaterialSourcePlaces = (
  gameDataBaseUrl: string,
  key: GameDataKey,
): Promise<MaterialSourcePlace[]> =>
  readGameData(gameDataBaseUrl, key, createUniqueArraySchema(materialSourcePlaceSchema, "id"));
