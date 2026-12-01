import type { FishingUnlock } from "#src/models/fishing/FishingUnlock";

import { fishingUnlockSchema } from "#src/models/fishing/FishingUnlock";
import { readGameData } from "#src/services/data/readGameData";

// The Serenitea Pot and the quest that unlock fishing, from the record that
// `pnpm -C scripts genshin:assets fishing` publishes
export const readFishingUnlock = (gameDataBaseUrl: string): Promise<FishingUnlock> =>
  readGameData(gameDataBaseUrl, "fishing/unlock", fishingUnlockSchema);
