import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";

// The game files of a layout's dumps that may hold a root, found by listing alone: a game object is dumped under its
// Name, on a disk that may tell no case apart, so a file holding a root holds a dump of its name. Everything under a
// Root stands in the root's own file, so a walk down from the roots needs no other file read, and a block can hold
// Hundreds of thousands of dumps its roots never reach. A root no dump is named after (a name the disk cannot spell)
// Takes every file of its block
export const readRootFiles = async (layoutDirectory: string, roots: readonly AssetRoot[]): Promise<Set<string>> => {
  const rootFiles = new Set<string>();
  for (const [blockName, blockRoots] of Map.groupBy(roots, ({ block }) => basename(block, ".blk"))) {
    const directory = join(layoutDirectory, blockName, AssetType.GameObject);
    if (!existsSync(directory)) continue;
    /* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one block's folders are listed at a
       time, each naming up to thousands of dumps */
    const files = await readdir(directory);
    const fileDumpNames: { dumpNames: Set<string>; file: string }[] = [];
    for (const file of files) {
      const dumps = await readdir(join(directory, file));
      fileDumpNames.push({ dumpNames: new Set(dumps.map((dump) => dump.toLowerCase())), file });
    }
    /* oxlint-enable sequential-loops/no-await-in-loop */
    for (const name of new Set(blockRoots.map((root) => `${root.name.toLowerCase()}.json`))) {
      const namedFiles = fileDumpNames.filter(({ dumpNames }) => dumpNames.has(name));
      for (const { file } of namedFiles.length > 0 ? namedFiles : fileDumpNames) rootFiles.add(file);
    }
  }
  return rootFiles;
};
