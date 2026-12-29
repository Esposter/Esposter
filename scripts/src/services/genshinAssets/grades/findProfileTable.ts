import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";
import { readObjectPointer } from "#src/services/genshinAssets/shared/readObjectPointer";

const POINTER_BYTES = 3 * SERIALIZED_WORD_BYTES;
// The grading table an environment profile names: the first of its serialized pointers that reaches one, each table
// Known by its path ID, which no two of the game's textures share. A profile that grades nothing points at none
export const findProfileTable = (
  profile: Buffer,
  pathIdTableMap: ReadonlyMap<string, IndexedAsset>,
): IndexedAsset | undefined => {
  for (let offset = 0; offset + POINTER_BYTES <= profile.length; offset += SERIALIZED_WORD_BYTES) {
    const table = pathIdTableMap.get(readObjectPointer(profile, offset).pathId);
    if (table) return table;
  }
  return undefined;
};
