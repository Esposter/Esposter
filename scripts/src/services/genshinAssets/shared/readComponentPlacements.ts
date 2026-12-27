import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { dropUnplacedSpawns } from "#src/services/genshinAssets/scene/dropUnplacedSpawns";
import { composeAssetPlacements } from "#src/services/genshinAssets/shared/composeAssetPlacements";
import { copySpawns } from "#src/services/genshinAssets/shared/copySpawns";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { readComponentLayout } from "#src/services/genshinAssets/shared/readComponentLayout";
import { readComponentRoots } from "#src/services/genshinAssets/shared/readComponentRoots";
import { getWorldRoots } from "#src/services/genshinAssets/world/getWorldRoots";
import { placeWorldPrefabs } from "#src/services/genshinAssets/world/placeWorldPrefabs";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { readWorldPlacements } from "#src/services/genshinAssets/world/readWorldPlacements";

// Where every object of a component stands, composed from its layout dumps with each spawned prefab under its anchor,
// Kept to the arrangements hanging from the roots its map names: one set of meshes is laid out several times across a
// Scene's blocks, and only some of those arrangements are the component's. Other roots can be named in their place, to
// Try another arrangement. Copied, every spawn's copies are laid out too, as the scene draws them while they scroll;
// Otherwise each prefab stands once, as its own data is fitted. A part of the open world's prefabs stand wherever the
// World sets them down, and are its roots beside the ones its map names. A root no placement reaches, a prefab a script
// Spawns at run time, is dropped rather than drawn at the origin. Other roots may stand in any of the dumps' files, so
// Only they read them all
export const readComponentPlacements = async (
  component: DerivedAssetComponent,
  { isCopied = false, roots }: { isCopied?: boolean; roots?: readonly string[] | undefined } = {},
): Promise<AssetPlacement[]> => {
  const [{ gameObjectDrawingMap, objects }, worldPlacements, world] = await Promise.all([
    readComponentLayout(component, { isRootsOnly: !roots }),
    readWorldPlacements(component),
    readWorldOptions(component),
  ]);
  const rootNames = new Set(
    roots ?? [...(await readComponentRoots(component)), ...getWorldRoots(world)].map(({ name }) => name),
  );
  const spawned = isCopied ? copySpawns(objects, DerivedAssetComponentMap[component].spawns ?? []) : objects;
  const laidOut = dropUnplacedSpawns(placeWorldPrefabs(spawned, worldPlacements), gameObjectDrawingMap);
  return composeAssetPlacements(laidOut, gameObjectDrawingMap).filter(({ root }) => rootNames.has(root));
};
