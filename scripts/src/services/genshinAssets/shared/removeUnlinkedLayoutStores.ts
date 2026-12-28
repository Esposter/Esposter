import { EXTRACTED_DIRECTORY, LAYOUT_STORES_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { existsSync } from "node:fs";
import { glob, readdir, readlink, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

// Removes each store of block layouts that no component links into any more, as one of an older game version or
// Exporter is once every component is extracted again. A run beside this one stages its blocks in a folder named after
// Its store, which is kept with it
export const removeUnlinkedLayoutStores = async (): Promise<void> => {
  if (!existsSync(LAYOUT_STORES_DIRECTORY)) return;
  const blockEntries = await Array.fromAsync(
    glob("*/{layout,.layout-*}/*", { cwd: EXTRACTED_DIRECTORY, withFileTypes: true }),
  );
  const linkedStores = new Set(
    await Promise.all(
      blockEntries
        .filter((entry) => entry.isSymbolicLink())
        .map(async ({ name, parentPath }) => basename(dirname(await readlink(join(parentPath, name))))),
    ),
  );
  const unlinkedStores = (await readdir(LAYOUT_STORES_DIRECTORY)).filter(
    (store) => ![...linkedStores].some((linkedStore) => store.startsWith(linkedStore)),
  );
  await Promise.all(
    unlinkedStores.map((store) => rm(join(LAYOUT_STORES_DIRECTORY, store), { force: true, recursive: true })),
  );
};
