import type { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import type { AssetType } from "#src/models/genshinAssets/shared/AssetType";

import { AnimeStudioGroupType } from "#src/models/genshinAssets/shared/AnimeStudioGroupType";
import {
  ANIMESTUDIO_UNPARSED_SUFFIX,
  EXPORT_MOVE_LOCK_ATTEMPTS,
  EXPORT_MOVE_LOCK_RETRY_MS,
  GENSHIN_ANIMESTUDIO_OPTIONS,
  INSTALLED_BLOCKS_DIRECTORY,
  SOURCE_EXPORT_SUFFIX,
} from "#src/services/genshinAssets/shared/constants";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { getResultAsync, noop, settleAll, sleep } from "@esposter/shared";
import { existsSync } from "node:fs";
import { readdir, rename, rm } from "node:fs/promises";
import { basename, join } from "node:path";

// One block's objects of each type exported into `<directory>/<block>/<type>/<file>/`, a folder per file (its CAB,
// Lowercase as the CAB map keys it), so every object is held with the file its pointers resolve from: AnimeStudio
// Groups a source's export under a folder named after the block, whose files are moved up a level. A type is its own
// Run, since a file's objects are named by their own names and two types' objects share one. An unparsed export writes
// The objects' bytes without AnimeStudio's parser, which refuses some of the game's shaders, into the same type's
// Folder
export const exportBlockBySource = async (
  block: string,
  types: readonly AssetType[],
  exportType: AnimeStudioExportType,
  directory: string,
  { isUnparsed = false }: { isUnparsed?: boolean } = {},
): Promise<void> => {
  const blockName = basename(block, ".blk");
  // Each type's export runs to completion, and its files are moved once AnimeStudio has written them, before the next
  // Type starts; a failed type stops the rest before they export, as a loop over the types would
  await settleAll(
    types.map((type) => async () => {
      const typeDirectory = join(directory, blockName, type);
      runAnimeStudio(
        [
          join(INSTALLED_BLOCKS_DIRECTORY, block),
          typeDirectory,
          "--types",
          isUnparsed ? `${type}${ANIMESTUDIO_UNPARSED_SUFFIX}` : type,
          "--export_type",
          exportType,
          "--group_assets",
          AnimeStudioGroupType.BySource,
        ],
        GENSHIN_ANIMESTUDIO_OPTIONS,
      );
      const sourceDirectory = join(typeDirectory, `${blockName}${SOURCE_EXPORT_SUFFIX}`);
      if (!existsSync(sourceDirectory)) return;
      const files = await readdir(sourceDirectory);
      // One move at a time: a burst of hundreds of renames is what Windows locks against, and each is quick alone
      await settleAll(
        files.map(
          (file) => () => moveUnlessLocked(join(sourceDirectory, file), join(typeDirectory, file.toLowerCase())),
        ),
        1,
      );
      await rm(sourceDirectory, { recursive: true });
    }),
    1,
  );
};
// Moves a file, retried over the lock Windows holds on it for a moment, since its refusal of a rename is the one thing
// A retry can change. Any other failure, and a lock still held after the last attempt, is thrown as it was
const moveUnlessLocked = async (from: string, to: string, attempt = 1): Promise<void> => {
  const result = await getResultAsync(() => rename(from, to));
  await result.match(noop, async (error) => {
    const isLocked = "code" in error && (error.code === "EPERM" || error.code === "EBUSY");
    if (!isLocked || attempt >= EXPORT_MOVE_LOCK_ATTEMPTS) throw error;
    await sleep(EXPORT_MOVE_LOCK_RETRY_MS);
    await moveUnlessLocked(from, to, attempt + 1);
  });
};
