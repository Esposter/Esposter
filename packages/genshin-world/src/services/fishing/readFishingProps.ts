import type { FishingPropPlace } from "#src/models/fishing/FishingPropPlace";

import { fishingPropPlaceSchema } from "#src/models/fishing/FishingPropPlace";
import { RegionId } from "#src/models/shared/RegionId";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The fishing-area props of each region `pnpm -C scripts genshin:assets fishing` publishes.
// Each carries its place, turn and scale
export const readFishingProps = (gameDataBaseUrl: string): Promise<Partial<Record<RegionId, FishingPropPlace[]>>> =>
  readGameData(gameDataBaseUrl, "fishing/props", z.partialRecord(z.enum(RegionId), z.array(fishingPropPlaceSchema)));
