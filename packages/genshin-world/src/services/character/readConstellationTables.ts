import type { CharacterConstellationKit } from "#src/models/character/CharacterConstellationKit";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { characterConstellationKitSchema } from "#src/models/character/CharacterConstellationKit";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The constellation table `pnpm -C scripts genshin:assets stats` publishes
export const readConstellationTables = (gameDataBaseUrl: string): Promise<CharacterConstellationKit[]> =>
  readGameData(
    gameDataBaseUrl,
    GameDataKeys.stats.characterConstellationKits,
    z.array(characterConstellationKitSchema),
  );
