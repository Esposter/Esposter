import {
  EXTRACTED_DIRECTORY,
  LAYOUT_STORES_DIRECTORY,
  ROOT_LAYOUTS_FOLDER,
  STAGED_LAYOUTS_INFIX,
} from "#src/services/genshinAssets/shared/constants";
import { checkIsProcessRunning } from "@esposter/shared-node/check-is-process-running";
import { existsSync } from "node:fs";
import { glob, readdir, readlink, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

// Removes each store of block layouts that nothing links into any more, as one of an older game version or exporter is
// Once every component is extracted again. A run beside this one stages its blocks in a folder named after its store
// And its process, so both are kept while that process runs, and the folder of a run that was killed goes
export const removeUnlinkedLayoutStores = async (): Promise<void> => {
  if (!existsSync(LAYOUT_STORES_DIRECTORY)) return;
  // The stores are listed before the links, since a run that ends in between has linked its blocks by the time its
  // Staged folder goes
  const stores = await readdir(LAYOUT_STORES_DIRECTORY);
  const keptStores = new Set(
    stores.flatMap((store) => {
      const [stagedStore, run] = store.split(STAGED_LAYOUTS_INFIX);
      return stagedStore && run && checkIsProcessRunning(Number(run.split("-", 1)[0])) ? [store, stagedStore] : [];
    }),
  );
  const blockEntries = await Array.fromAsync(
    glob(`*/{layout,.layout-*,${ROOT_LAYOUTS_FOLDER}}/*`, { cwd: EXTRACTED_DIRECTORY, withFileTypes: true }),
  );
  const linkedStores = await Promise.all(
    blockEntries
      .filter((entry) => entry.isSymbolicLink())
      .map(async ({ name, parentPath }) => basename(dirname(await readlink(join(parentPath, name))))),
  );
  for (const linkedStore of linkedStores) keptStores.add(linkedStore);
  await Promise.all(
    stores
      .filter((store) => !keptStores.has(store))
      .map((store) => rm(join(LAYOUT_STORES_DIRECTORY, store), { force: true, recursive: true })),
  );
};
