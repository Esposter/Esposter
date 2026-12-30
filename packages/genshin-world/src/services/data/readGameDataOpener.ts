import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { getHostedAssetUrl } from "hosted-assets";

// A record fetched by its key, to be parsed by its schema only as it is opened, a copy each time: checking a region's
// Places holds the page's thread up, so its reader opens each in its own turn. The lock names the record's object
export const readGameDataOpener = async <T>(
  gameDataBaseUrl: string,
  key: GameDataKey,
  schema: z.ZodType<T>,
): Promise<() => T> => {
  const record = await readGameDataObject(getHostedAssetUrl(gameDataBaseUrl, getGameDataRecord(key)));
  return () => schema.parse(record);
};
