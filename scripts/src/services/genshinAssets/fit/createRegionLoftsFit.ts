import type { LoftSource } from "#src/models/genshinAssets/fit/LoftSource";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { Loft } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { checkIsLoftMesh } from "#src/services/genshinAssets/fit/checkIsLoftMesh";
import { readWitnessLayout } from "#src/services/genshinAssets/fit/readWitnessLayout";
import { runFitShards } from "#src/services/genshinAssets/fit/runFitShards";
import { toHullPlacements } from "#src/services/genshinAssets/fit/toHullPlacements";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { GameDataset } from "genshin-world/definitions";
import { stat } from "node:fs/promises";
import { join } from "node:path";

// A region's lofts fit, published as the region's own record, `regions/<region>/lofts`: every built or rock mesh its
// Witness places, as lofts in the mesh's own frame, and each place it stands. The meshes are dealt out over the
// Machine's cores in order of size, so each core takes a like share of the large ones. A mesh whose every piece is trim
// Has no lofts, so neither it nor its places are kept
export const createRegionLoftsFit =
  (region: DerivedAssetComponent): (() => Promise<GameDataBuild>) =>
  async () => {
    const { materials, placements } = await readWitnessLayout(region);
    const meshMaterialsMap = new Map<string, LoftSource>();
    for (const placement of placements)
      if (checkIsLoftMesh(placement.mesh) && !meshMaterialsMap.has(placement.mesh))
        meshMaterialsMap.set(placement.mesh, {
          materials: placement.materials.flatMap((material) => materials[material] ?? []),
          mesh: placement.mesh,
        });
    const { assets } = getComponentDirectory(region);
    const loftSources = await Promise.all(
      Array.from(meshMaterialsMap.values(), async (loftSource) => {
        const { size } = await stat(join(assets, AssetType.Mesh, `${loftSource.mesh}.obj`));
        return { loftSource, size };
      }),
    );
    const meshLofts = await runFitShards<[mesh: string, lofts: Loft[]]>(
      new URL("loftWorker.ts", import.meta.url),
      assets,
      loftSources
        .toSorted((firstSource, secondSource) => secondSource.size - firstSource.size)
        .map(({ loftSource }) => loftSource),
    );
    const lofts = Object.fromEntries(
      meshLofts.filter(([, fitted]) => fitted.length > 0).toSorted(([first], [second]) => first.localeCompare(second)),
    );
    const places = toHullPlacements(placements, (mesh) => mesh in lofts).map(({ hull, ...place }) => ({
      ...place,
      mesh: hull,
    }));
    const loftCount = Object.values(lofts).reduce((sum, fitted) => sum + fitted.length, 0);
    return {
      notes: [
        `${region} lofts: ${Object.keys(lofts).length} of ${meshMaterialsMap.size} meshes as ${loftCount} lofts, ${places.length} places`,
      ],
      objects: { [`${GameDataset.Regions}/${region}/lofts`]: { lofts, placements: places } },
    };
  };
