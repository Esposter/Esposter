import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";

import { puzzlePlaceSchema } from "#src/models/puzzle/PuzzlePlace";
import { readGameData } from "#src/services/data/readGameData";
import { createUniqueArraySchema } from "@esposter/shared";

// A region's puzzle places as `genshin:assets puzzles` publishes them, fetched by the key the lock holds for them from
// The hosted game data and checked against their schema as they arrive, with each place's id unique
export const readRegionPuzzlePlaces = (gameDataBaseUrl: string, key: GameDataKey): Promise<PuzzlePlace[]> =>
  readGameData(gameDataBaseUrl, key, createUniqueArraySchema(puzzlePlaceSchema, "id"));
