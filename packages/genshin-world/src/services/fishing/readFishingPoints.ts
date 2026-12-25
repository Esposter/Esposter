import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";

import { fishingPointPlaceSchema } from "#src/models/fishing/FishingPointPlace";
import { RegionId } from "#src/models/shared/RegionId";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The fishing points of each region `pnpm -C scripts genshin:assets fishing` publishes
export const readFishingPoints = (gameDataBaseUrl: string): Promise<Partial<Record<RegionId, FishingPointPlace[]>>> =>
  readGameData(gameDataBaseUrl, "fishing/points", z.partialRecord(z.enum(RegionId), z.array(fishingPointPlaceSchema)));
