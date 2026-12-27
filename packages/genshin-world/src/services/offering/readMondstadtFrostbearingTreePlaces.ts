import type { MapPlace } from "#src/models/world/MapPlace";

import { mapPlaceSchema } from "#src/models/world/MapPlace";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// Mondstadt's Frostbearing Tree places `pnpm -C scripts genshin:assets offerings` publishes
export const readMondstadtFrostbearingTreePlaces = (gameDataBaseUrl: string): Promise<MapPlace[]> =>
  readGameData(gameDataBaseUrl, "frostbearingTreePlaces/mondstadt", z.array(mapPlaceSchema));
