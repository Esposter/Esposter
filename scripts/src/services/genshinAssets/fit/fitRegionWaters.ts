import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { DryRunOptions } from "#src/models/shared/DryRunOptions";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { computeWaterSurfaces } from "#src/services/genshinAssets/fit/computeWaterSurfaces";
import { readWaterMeshes } from "#src/services/genshinAssets/fit/readWaterMeshes";
import { selectGroundedWaters } from "#src/services/genshinAssets/fit/selectGroundedWaters";
import { writeRegionKey } from "#src/services/genshinAssets/fit/writeRegionKey";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readWorldTerrainHeight } from "#src/services/genshinAssets/world/readWorldTerrainHeight";

// A region's own still waters, its sea and its ponds, each at its level inside its outline, highest first. Written to
// The region's data file as its `waters`, returning the file's path and the count as the build's note. A dry run
// Writes nothing and says so
export const fitRegionWaters = async (
  component: DerivedAssetComponent,
  { isDryRun }: DryRunOptions,
): Promise<GameDataBuild> => {
  const [meshes, readTerrainHeight, [originX, originY, originZ]] = await Promise.all([
    readWaterMeshes(component),
    readWorldTerrainHeight(component),
    readWorldOrigin(component),
  ]);
  const waters = selectGroundedWaters(
    meshes.flatMap((mesh) => computeWaterSurfaces(mesh)),
    (x, z) => readTerrainHeight(originX + x, originZ - z) - originY,
  ).toSorted((firstSurface, secondSurface) => secondSurface.level - firstSurface.level);
  const cornerCount = waters.reduce((sum, { outline }) => sum + outline.length, 0);
  const note = await writeRegionKey(
    component,
    "waters",
    waters,
    `${waters.length} still waters, ${cornerCount} corners`,
    { isDryRun },
  );
  return { notes: [note], objects: {} };
};
