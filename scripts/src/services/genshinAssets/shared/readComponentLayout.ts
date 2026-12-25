import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { SceneLayout } from "#src/models/genshinAssets/shared/SceneLayout";

import { applySpawns } from "#src/services/genshinAssets/shared/applySpawns";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { getClosureRoots } from "#src/services/genshinAssets/shared/getClosureRoots";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readComponentRoots } from "#src/services/genshinAssets/shared/readComponentRoots";
import { readRootFiles } from "#src/services/genshinAssets/shared/readRootFiles";
import { readSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { withFinalizerAsync } from "@esposter/shared";

// The layout reads still in flight, by component and by whether only its roots' files are read. A component's fit
// Starts several reads at once, each needing the layout first, and Windrise's dumps hold many files, so they share one
// Read rather than parsing them four times at once. The entry is dropped as the read settles, so no layout outlives the
// Readers holding it
const pendingLayoutMap = new Map<string, Promise<SceneLayout>>();
// A component's layout dumps read as its scene, with every prefab its scripts spawn hung from its anchor. Read for its
// Roots only, the files none of them stands in are left out, which a block can hold hundreds of thousands of dumps of
export const readComponentLayout = (
  component: DerivedAssetComponent,
  { isRootsOnly = false }: { isRootsOnly?: boolean } = {},
): Promise<SceneLayout> => {
  const pendingKey = `${component}/${isRootsOnly}`;
  const pendingLayout = pendingLayoutMap.get(pendingKey);
  if (pendingLayout) return pendingLayout;
  const layout = withFinalizerAsync(
    async () => {
      const { layout: layoutDirectory } = getComponentDirectory(component);
      const rootFiles = isRootsOnly
        ? await readRootFiles(
            layoutDirectory,
            getClosureRoots(component, await readComponentRoots(component), await readWorldOptions(component)),
          )
        : undefined;
      const sceneLayout = await readSceneLayout(layoutDirectory, (file) => rootFiles?.has(file) ?? true);
      return {
        ...sceneLayout,
        objects: applySpawns(sceneLayout.objects, DerivedAssetComponentMap[component].spawns ?? []),
      };
    },
    () => {
      pendingLayoutMap.delete(pendingKey);
    },
  );
  pendingLayoutMap.set(pendingKey, layout);
  return layout;
};
