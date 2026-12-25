import type { DumpedTransform } from "#src/models/genshinAssets/shared/DumpedTransform";
import type { NamedObject } from "#src/models/genshinAssets/world/NamedObject";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readAll } from "#src/services/genshinAssets/shared/readAll";
import { settleAll } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";

// The files (CABs) listed at once, and those whose transforms are read at once, each of them several files at a time
const FILE_LIST_CONCURRENCY = 32;
const FILE_READ_CONCURRENCY = 4;
const DUMP_EXTENSION = ".json";
// The game objects of the given names in a layout's dumps, by name. A capital's blocks dump hundreds of thousands of
// Files, each slow to open, and a game object is dumped under its own name, so a file (CAB) whose listing names none of
// Them is passed over unread. In the rest only the transforms are read, since each names its game object and its
// Parent, and there is one for every game object, where those sharing a name overwrite each other's own dump. The
// Listing is compared in lower case, as the disk keeps one dump for two names that differ in case alone
export const readNamedObjects = async (
  layoutDirectory: string,
  names: ReadonlySet<string>,
): Promise<Map<string, NamedObject[]>> => {
  const dumpNames = new Set(Array.from(names, (name) => `${name}${DUMP_EXTENSION}`.toLowerCase()));
  const blocks = await readdir(layoutDirectory);
  const blockFiles = await settleAll(
    blocks.map((block) => async () => {
      const directory = join(layoutDirectory, block, AssetType.GameObject);
      const files = existsSync(directory) ? await readdir(directory) : [];
      return files.map((file) => ({ block, file }));
    }),
  );
  const namingFiles = await settleAll(
    blockFiles.flat().map(({ block, file }) => async () => {
      const dumps = await readdir(join(layoutDirectory, block, AssetType.GameObject, file));
      return dumps.some((dump) => dumpNames.has(dump.toLowerCase())) ? [{ block, file }] : [];
    }),
    FILE_LIST_CONCURRENCY,
  );
  const objects = await settleAll(
    namingFiles.flat().map(({ block, file }) => async () => {
      const transforms = await readAll<DumpedTransform>(join(layoutDirectory, block, AssetType.Transform, file));
      return transforms
        .filter(({ m_GameObject }) => names.has(m_GameObject.Name))
        .map(({ m_Father, m_GameObject }): NamedObject => ({
          block,
          gameObjectId: m_GameObject.m_PathID,
          name: m_GameObject.Name,
          parentId: m_Father.m_PathID,
        }));
    }),
    FILE_READ_CONCURRENCY,
  );
  return Map.groupBy(objects.flat(), ({ name }) => name);
};
