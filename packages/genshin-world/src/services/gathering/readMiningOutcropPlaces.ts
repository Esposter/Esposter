import type { GatheringPlace } from "#src/models/gathering/GatheringPlace";
import type { RegionId } from "#src/models/shared/RegionId";

import { gatheringPlaceSchema } from "#src/models/gathering/GatheringPlace";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// A region's mining outcrop places, fetched by their key from the hosted game data
export const readMiningOutcropPlaces = (gameDataBaseUrl: string, regionId: RegionId): Promise<GatheringPlace[]> =>
  readGameData(gameDataBaseUrl, `miningOutcrops/${regionId}`, z.array(gatheringPlaceSchema));
