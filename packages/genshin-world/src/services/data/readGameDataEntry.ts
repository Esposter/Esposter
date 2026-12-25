import type { GameDataIndexKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { findGameDataEntry } from "#src/services/data/findGameDataEntry";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A record read by an id, found through its index: the index object names the record's hash, and an id the index does
// Not name is a missing entry rather than a fetch of a guessed object
export const readGameDataEntry = async <T>(
  gameDataBaseUrl: string,
  indexKey: GameDataIndexKey,
  entryId: string,
  schema: z.ZodType<T>,
): Promise<T> => {
  const record = await findGameDataEntry(gameDataBaseUrl, indexKey, entryId, schema);
  if (!record) throw new InvalidOperationError(Operation.Read, `${indexKey}/${entryId}`, "is not in its index");
  return record;
};
