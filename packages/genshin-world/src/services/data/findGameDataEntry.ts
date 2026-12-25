import type { GameDataIndexKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { getGameDataEntryName } from "#src/services/data/getGameDataEntryName";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { getHostedAssetUrl } from "hosted-assets";

// A record read by an id through its index, or none for an id the index does not name, which costs no fetch
export const findGameDataEntry = async <T>(
  gameDataBaseUrl: string,
  indexKey: GameDataIndexKey,
  entryId: string,
  schema: z.ZodType<T>,
): Promise<T | undefined> => {
  const index = await readGameDataIndex(gameDataBaseUrl, indexKey);
  const hash = Object.hasOwn(index, entryId) ? index[entryId] : undefined;
  if (!hash) return undefined;
  return schema.parse(
    await readGameDataObject(getHostedAssetUrl(gameDataBaseUrl, getGameDataEntryName(indexKey, hash))),
  );
};
