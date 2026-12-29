import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { Loft } from "genshin-engine";

import { readFarTints } from "#src/services/genshinAssets/farModels/readFarTints";
import { checkIsLightMaterial } from "#src/services/genshinAssets/fit/checkIsLightMaterial";
import { checkIsLoftMesh } from "#src/services/genshinAssets/fit/checkIsLoftMesh";
import { fitSceneParts } from "#src/services/genshinAssets/fit/fitSceneParts";
import { readWitnessLayout } from "#src/services/genshinAssets/fit/readWitnessLayout";
import { toPartPlacements } from "#src/services/genshinAssets/fit/toPartPlacements";
import { toSceneParts } from "#src/services/genshinAssets/fit/toSceneParts";
import { takeOne } from "@esposter/shared";
import { GameDataset } from "genshin-world/definitions";

// A region's lofts fit, published as the region's own record, `regions/<region>/lofts`: every built or rock mesh its
// Witness places, as lofts in the mesh's own frame, painted as the game's far models show it, and each place it stands.
// A mesh drawn as light alone is no shape, and is left out
export const createRegionLoftsFit =
  (region: DerivedAssetComponent): (() => Promise<GameDataBuild>) =>
  async () => {
    const { materials, placements } = await readWitnessLayout(region);
    const lightNames = new Set(Object.keys(materials).filter((name) => checkIsLightMaterial(takeOne(materials, name))));
    const parts = toSceneParts(
      placements.filter(
        ({ materials: names, mesh }) => checkIsLoftMesh(mesh) && !names.every((name) => lightNames.has(name)),
      ),
    );
    const farTints = await readFarTints(region, parts, materials);
    const workerUrl = new URL("loftWorker.ts", import.meta.url);
    const lofts = await fitSceneParts<Loft[]>(region, parts, materials, workerUrl, farTints);
    const places = toPartPlacements(parts, lofts);
    const loftCount = Object.values(lofts).reduce((sum, fitted) => sum + fitted.length, 0);
    return {
      notes: [
        `${region} lofts: ${Object.keys(lofts).length} parts as ${loftCount} lofts, ${places.length} of ${parts.length} places`,
      ],
      objects: { [`${GameDataset.Regions}/${region}/lofts`]: { lofts, placements: places } },
    };
  };
