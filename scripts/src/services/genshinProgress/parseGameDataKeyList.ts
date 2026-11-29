import type { GenshinLockKeys } from "#src/models/genshinProgress/GenshinLockKeys";

import { GAME_DATA_INDEX_KEYS_NAME, GAME_DATA_KEYS_NAME } from "#src/services/gameData/constants";
import { readLeaves } from "#src/services/genshinProgress/readLeaves";

// The keys the world's key list names, the datasets read whole and the indexes read by id
export const parseGameDataKeyList = (text: string): GenshinLockKeys => ({
  indexes: readLeaves(text, GAME_DATA_INDEX_KEYS_NAME),
  objects: readLeaves(text, GAME_DATA_KEYS_NAME),
});
