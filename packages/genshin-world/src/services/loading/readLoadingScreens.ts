import type { LoadingScreens } from "#src/models/loading/LoadingScreens";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { loadingScreensSchema } from "#src/models/loading/LoadingScreens";
import { readGameData } from "#src/services/data/readGameData";

// The loading screens a jump passes through, as `pnpm -C scripts genshin:assets loading-screens` publishes them,
// Checked as they arrive
export const readLoadingScreens = (gameDataBaseUrl: string): Promise<LoadingScreens> =>
  readGameData(gameDataBaseUrl, GameDataKeys.loadingScreens, loadingScreensSchema);
