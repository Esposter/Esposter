import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { computeMemoryBoundedShardCount } from "#src/services/genshinAssets/blocks/computeMemoryBoundedShardCount";
import { LAYOUT_ASSET_TYPES, STAGED_LAYOUTS_INFIX } from "#src/services/genshinAssets/shared/constants";
import { exportBlockBySource } from "#src/services/genshinAssets/shared/exportBlockBySource";
import { getLayoutStoreDirectory } from "#src/services/genshinAssets/shared/getLayoutStoreDirectory";
import { moveUnlessLocked } from "#src/services/genshinAssets/shared/moveUnlessLocked";
import { ANIMESTUDIO_BLOCK_RUN_MEMORY_GIGABYTES } from "#src/services/recreation/animeStudio/constants";
import { forEachConcurrently } from "#src/services/shared/forEachConcurrently";
import { settleAll, withFinalizerAsync } from "@esposter/shared";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, symlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

// Each block's layout linked into a component's layout folder from the store every component shares, the blocks the
// Store does not hold yet dumped into it first. A block is dumped beside the store and moved in once it is whole, so a
// Run that is stopped keeps the blocks it finished, and the next one dumps only the rest
export const dumpBlockLayouts = async (blocks: Iterable<string>, layoutDirectory: string): Promise<void> => {
  const unlinkedBlocks = [...new Set(blocks)].filter(
    (block) => !existsSync(join(layoutDirectory, basename(block, ".blk"))),
  );
  if (unlinkedBlocks.length === 0) return;
  const storeDirectory = await getLayoutStoreDirectory();
  await mkdir(dirname(storeDirectory), { recursive: true });
  // Staged before the store is made, and named by this process, so `removeUnlinkedLayoutStores` beside this run keeps
  // A store nothing links into yet
  const stagedDirectory = await mkdtemp(`${storeDirectory}${STAGED_LAYOUTS_INFIX}${process.pid}-`);
  await withFinalizerAsync(
    async () => {
      await mkdir(storeDirectory, { recursive: true });
      await forEachConcurrently(
        unlinkedBlocks,
        await computeMemoryBoundedShardCount(ANIMESTUDIO_BLOCK_RUN_MEMORY_GIGABYTES),
        async (block) => {
          const blockName = basename(block, ".blk");
          const storedBlock = join(storeDirectory, blockName);
          if (!existsSync(storedBlock)) {
            const stagedBlock = join(stagedDirectory, blockName);
            await mkdir(stagedBlock);
            // One type at a time, since the blocks beside this one already fill the machine
            await settleAll(
              LAYOUT_ASSET_TYPES.map(
                (type) => () => exportBlockBySource(block, type, AnimeStudioExportType.Json, stagedDirectory),
              ),
              1,
            );
            // Another component's run may have stored the same block meanwhile
            if (!existsSync(storedBlock)) await moveUnlessLocked(stagedBlock, storedBlock);
          }
          await symlink(storedBlock, join(layoutDirectory, blockName), "junction");
        },
      );
    },
    () => rm(stagedDirectory, { force: true, recursive: true }),
  );
};
