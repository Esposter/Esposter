import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { DumpedTransform } from "#src/models/genshinAssets/shared/DumpedTransform";
import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { ROOT_PARENT_ID } from "#src/services/genshinAssets/shared/constants";
import { readAll } from "#src/services/genshinAssets/shared/readAll";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";
import { settleAll } from "@esposter/shared";
import { basename, join } from "node:path";

// The files whose transforms are read at once, each of them several dumps at a time
const FILE_READ_CONCURRENCY = 16;
// The root of each prefab file, by the file's key (`toFileKey`), from its block's layout dumps: a prefab is a file of
// Its own, so its root is the one object of the file with no parent. A file that dumps no such object, or several, has
// No root, so it is reported rather than exported from a guess
export const readFileRoots = async (
  layoutDirectory: string,
  files: readonly AssetFile[],
  cabMap: ReadonlyMap<string, CabEntry>,
): Promise<Map<string, AssetRoot>> => {
  const wantedFiles = new Map(files.map((file) => [toFileKey(file), file]));
  const cabs = [...cabMap].filter(([, entry]) => wantedFiles.has(toFileKey(entry)));
  const roots = await settleAll(
    cabs.map(([cab, entry]) => async () => {
      const transforms = await readAll<DumpedTransform>(
        join(layoutDirectory, basename(entry.block, ".blk"), AssetType.Transform, cab),
      );
      const [root, ...others] = transforms.filter(({ m_Father }) => m_Father.m_PathID === ROOT_PARENT_ID);
      if (!root || others.length > 0) return [];
      const { m_PathID, Name } = root.m_GameObject;
      return [[toFileKey(entry), { block: entry.block, name: Name, pathId: m_PathID }] as const];
    }),
    FILE_READ_CONCURRENCY,
  );
  return new Map(roots.flat());
};
