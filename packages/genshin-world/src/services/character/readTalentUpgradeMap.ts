import type { TalentUpgradeMap } from "#src/models/character/TalentUpgradeMap";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { talentUpgradeMapSchema } from "#src/models/character/TalentUpgradeMap";
import { readGameData } from "#src/services/data/readGameData";

// The talent upgrades `pnpm -C scripts genshin:assets stats` publishes, fetched by their key from the hosted game data
// And checked against their shape as they arrive
export const readTalentUpgradeMap = (gameDataBaseUrl: string): Promise<TalentUpgradeMap> =>
  readGameData(gameDataBaseUrl, GameDataKeys.stats.talentUpgrades, talentUpgradeMapSchema);
