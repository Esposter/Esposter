import type { ModulePart } from "#src/models/genshinAssets/world/ModulePart";
import type { PrefabFile } from "#src/models/genshinAssets/world/PrefabFile";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportBlocksBySource } from "#src/services/genshinAssets/shared/exportBlocksBySource";
import { MODULE_GROUP_NAME_SUFFIX } from "#src/services/genshinAssets/world/constants";
import { parseModuleGroup } from "#src/services/genshinAssets/world/parseModuleGroup";
import { toFileKey } from "#src/services/genshinAssets/world/toFileKey";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { existsSync } from "node:fs";
import { readdir, readFile, rm } from "node:fs/promises";
import { basename, join } from "node:path";

// The parts of each module group among some prefabs, by the group's world id. Such a prefab holds no mesh of its own:
// Its file depends on the file of its group asset, exported raw into a folder of its own and removed once read
export const readModuleGroups = async (
  prefabFiles: ReadonlyMap<number, PrefabFile>,
  cabMap: ReadonlyMap<string, CabEntry>,
): Promise<Map<number, ModulePart[]>> => {
  const fileKeyEntryMap = new Map(Array.from(cabMap.values(), (entry) => [toFileKey(entry), entry]));
  const groups = [...prefabFiles].flatMap(([prefabId, { file, root }]) => {
    if (!root.name.endsWith(MODULE_GROUP_NAME_SUFFIX)) return [];
    const { dependencies = [] } = fileKeyEntryMap.get(toFileKey(file)) ?? {};
    return dependencies.flatMap((cab) => {
      const block = cabMap.get(cab)?.block;
      return block ? [{ block, cab, prefabId }] : [];
    });
  });
  const directory = await createTempDirectory("module-groups-");
  return withFinalizerAsync(
    async () => {
      const type = AssetType.LightWeightInstanceModularGroupAsset;
      await exportBlocksBySource(
        groups.map(({ block }) => block),
        [type],
        AnimeStudioExportType.Raw,
        directory,
        { isUnparsed: true },
      );
      const groupParts = await Promise.all(
        groups.map(async ({ block, cab, prefabId }) => {
          const cabDirectory = join(directory, basename(block, ".blk"), type, cab);
          if (!existsSync(cabDirectory)) return [];
          const names = await readdir(cabDirectory);
          return Promise.all(
            names.map(async (name) => {
              const bytes = await readFile(join(cabDirectory, name));
              return [prefabId, parseModuleGroup(bytes)] as const;
            }),
          );
        }),
      );
      return new Map(groupParts.flat());
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
