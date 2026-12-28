import type { PrefabFile } from "#src/models/genshinAssets/world/PrefabFile";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { parseFileIndex } from "#src/services/genshinAssets/world/parseFileIndex";
import { readFileRoots } from "#src/services/genshinAssets/world/readFileRoots";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";

// Each prefab by its world id, from the path hash given for it: the file the hash names in the game's own index of its
// Files, whose block's layout is dumped, and that file's root. A prefab with no hash, no file or no root is left out
export const readPrefabFiles = async (
  fileIndex: Buffer,
  prefabIdPathHashMap: ReadonlyMap<number, string>,
  layoutDirectory: string,
  dumpLayouts: (blocks: readonly string[]) => Promise<void>,
  cabMap: ReadonlyMap<string, CabEntry>,
): Promise<Map<number, PrefabFile>> => {
  const pathFiles = parseFileIndex(fileIndex, new Set(prefabIdPathHashMap.values().filter(Boolean)));
  const files = [...pathFiles.values()];
  await dumpLayouts(files.map(({ block }) => block));
  const fileRoots = await readFileRoots(layoutDirectory, files, cabMap);
  return new Map(
    [...prefabIdPathHashMap].flatMap(([prefabId, pathHash]) => {
      const file = pathFiles.get(pathHash);
      const root = file ? fileRoots.get(toFileKey(file)) : undefined;
      return file && root ? [[prefabId, { file, root }] as const] : [];
    }),
  );
};
