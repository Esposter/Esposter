/* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one clip file is open at a time, since a
   block holds more clips than the descriptors a process may open at once */
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Every clip `exportClipBlocks` wrote under the directory, parsed, one block's clips read at a time
export const readExportedClips = async <Clip>(directory: string): Promise<Clip[]> => {
  const clips: Clip[] = [];
  for (const block of await readdir(directory)) {
    const clipDirectory = join(directory, block, AssetType.AnimationClip);
    if (!existsSync(clipDirectory)) continue;
    for (const file of await readdir(clipDirectory))
      clips.push(parseMachineJson<Clip>(await readFile(join(clipDirectory, file), "utf8")));
  }
  return clips;
};
