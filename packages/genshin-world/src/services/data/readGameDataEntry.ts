import type { GameDataIndexKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { getGameDataEntryName } from "#src/services/data/getGameDataEntryName";
import { readGameDataIndex } from "#src/services/data/readGameDataIndex";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getHostedAssetUrl } from "hosted-assets";

// A record read by an id, found through its index: the index object names the record's hash, and an id the index does
// Not name is a missing entry rather than a fetch of a guessed object
export const readGameDataEntry = async <T>(
  gameDataBaseUrl: string,
  indexKey: GameDataIndexKey,
  entryId: string,
  schema: z.ZodType<T>,
): Promise<T> => {
  const index = await readGameDataIndex(gameDataBaseUrl, indexKey);
  const hash = Object.hasOwn(index, entryId) ? index[entryId] : undefined;
  if (hash === undefined)
    throw new InvalidOperationError(Operation.Read, `${indexKey}/${entryId}`, "is not in its index");
  return schema.parse(
    await readGameDataObject(getHostedAssetUrl(gameDataBaseUrl, getGameDataEntryName(indexKey, hash))),
  );
};
