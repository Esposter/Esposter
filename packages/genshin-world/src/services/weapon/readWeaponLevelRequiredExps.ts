import type { RarityRequiredExpsMap } from "#src/models/weapon/RarityRequiredExpsMap";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The weapon levelling table `pnpm -C scripts genshin:assets stats` publishes
export const readWeaponLevelRequiredExps = (gameDataBaseUrl: string): Promise<RarityRequiredExpsMap> =>
  readGameData(
    gameDataBaseUrl,
    GameDataKeys.stats.weaponLevelRequiredExps,
    z.record(z.string(), z.array(z.int().positive())),
  );
