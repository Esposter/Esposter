import type { StatTables } from "#src/models/character/StatTables";

import { parseStatTables } from "#src/services/character/parseStatTables";
import { readRawStatTables } from "#src/services/character/readRawStatTables";

// The game's stat tables, as `pnpm -C scripts genshin:assets stats` writes them from the dump's game tables
export const readStatTables = async (gameDataBaseUrl: string): Promise<StatTables> =>
  parseStatTables(await readRawStatTables(gameDataBaseUrl));
