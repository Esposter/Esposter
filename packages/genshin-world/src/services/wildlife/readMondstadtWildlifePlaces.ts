import type { WildlifePlace } from "#src/models/wildlife/WildlifePlace";

import { GameDataset } from "#src/models/data/GameDataset";
import { wildlifePlaceSchema } from "#src/models/wildlife/WildlifePlace";
import { readRegionPlaces } from "#src/services/data/readRegionPlaces";

// Mondstadt's wildlife places as `genshin:assets wildlife` publishes them, fetched by their key from the hosted game
// Data and checked against their schema as they arrive, with each place's id unique
export const readMondstadtWildlifePlaces = (gameDataBaseUrl: string): Promise<WildlifePlace[]> =>
  readRegionPlaces(gameDataBaseUrl, `${GameDataset.Wildlife}/mondstadt`, wildlifePlaceSchema);
