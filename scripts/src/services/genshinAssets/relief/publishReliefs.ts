/* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: a region's cells fill a core, so one
   region is drawn and written at a time */
import type { DryRunOptions } from "#src/models/shared/DryRunOptions";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { publishGameDataPlan } from "#src/services/gameData/publishGameDataPlan";
import { RELIEF_DIRECTORY, RELIEF_FOLDER } from "#src/services/genshinAssets/relief/constants";
import { drawRegionRelief } from "#src/services/genshinAssets/relief/drawRegionRelief";
import { readWorldLand } from "#src/services/genshinAssets/relief/readWorldLand";
import { readCatalogueRegions } from "#src/services/genshinAssets/shared/readCatalogueRegions";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { planHostedAssetFiles } from "#src/services/hostedAssets/planHostedAssetFiles";
import { readHostedAssetSourceFolder } from "#src/services/hostedAssets/readHostedAssetSourceFolder";
import { DATA_ROOT } from "@esposter/shared-node/cache";
import { computeRegionReliefBox, GameDataset, getRegionReliefKey } from "genshin-world/definitions";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

// Every region's relief drawn again from the ground the world now lays, and published together, so no region's picture
// Is left showing a ground the world no longer has. A region with no area on the surface has none
export const publishReliefs = async ({ isDryRun }: DryRunOptions): Promise<string> => {
  const [regions, land, origin] = await Promise.all([
    readCatalogueRegions(),
    readWorldLand(),
    readWorldOrigin(DerivedAssetComponent.Windrise),
  ]);
  await rm(RELIEF_DIRECTORY, { force: true, recursive: true });
  await mkdir(RELIEF_DIRECTORY, { recursive: true });
  for (const region of regions) {
    const box = computeRegionReliefBox(region);
    if (!box) continue;
    const relief = await drawRegionRelief(region, box, land, origin);
    await writeFile(join(RELIEF_DIRECTORY, basename(getRegionReliefKey(region.id))), relief);
  }
  const files = await readHostedAssetSourceFolder(DATA_ROOT, RELIEF_FOLDER, []);
  return publishGameDataPlan({
    isDryRun,
    plan: planHostedAssetFiles(GameDataset.Reliefs, files),
    scopes: [GameDataset.Reliefs],
  });
};
