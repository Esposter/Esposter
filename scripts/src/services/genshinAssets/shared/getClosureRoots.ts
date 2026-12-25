import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";

import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { getWorldRoots } from "#src/services/genshinAssets/world/getWorldRoots";

// Every root a component's closure starts from: its own, each prefab its scripts spawn and each the open world places
export const getClosureRoots = (
  component: DerivedAssetComponent,
  componentRoots: readonly AssetRoot[],
  world: undefined | WorldOptions,
): AssetRoot[] => [
  ...componentRoots,
  ...(DerivedAssetComponentMap[component].spawns ?? []).map(({ prefab }) => prefab),
  ...getWorldRoots(world),
];
