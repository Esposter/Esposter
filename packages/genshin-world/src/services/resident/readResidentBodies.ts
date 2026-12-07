import type { ResidentBodies } from "#src/models/world/ResidentBodies";

import { residentBodiesSchema } from "#src/models/world/ResidentBodies";
import { readGameData } from "#src/services/data/readGameData";

// Each resident's body type, as `pnpm -C scripts genshin:assets resident-bodies` publishes it, fetched by its key from
// The hosted game data and checked against the world's schema as it arrives
export const readResidentBodies = (gameDataBaseUrl: string): Promise<ResidentBodies> =>
  readGameData(gameDataBaseUrl, "residents/bodies", residentBodiesSchema);
