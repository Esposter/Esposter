import type { FishBait } from "#src/models/fishing/FishBait";

import { fishBaitSchema } from "#src/models/fishing/FishBait";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The baits `pnpm -C scripts genshin:assets fishing` publishes, each with the fish it draws
export const readFishBaits = (gameDataBaseUrl: string): Promise<FishBait[]> =>
  readGameData(gameDataBaseUrl, "fishing/baits", z.array(fishBaitSchema));
