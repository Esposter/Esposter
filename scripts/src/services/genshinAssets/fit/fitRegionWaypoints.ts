import type { DryRunOptions } from "#src/models/shared/DryRunOptions";

import { selectFittedRegions } from "#src/services/genshinAssets/fit/selectFittedRegions";
import { toPairedLandmarks } from "#src/services/genshinAssets/fit/toPairedLandmarks";
import { InteractiveMapRegionMap } from "#src/services/genshinAssets/points/InteractiveMapRegionMap";
import { readFittedRegions } from "#src/services/genshinAssets/residents/readFittedRegions";
import { CATALOGUE_PATH } from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { orderLandmarks } from "#src/services/genshinAssets/shared/orderLandmarks";
import { readCatalogueRegions } from "#src/services/genshinAssets/shared/readCatalogueRegions";
import { readFloorOffset } from "#src/services/genshinAssets/shared/readFloorOffset";
import { readRegionData } from "#src/services/genshinAssets/shared/readRegionData";
import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { writeRegionData } from "#src/services/genshinAssets/shared/writeRegionData";
import { readSceneTransportPoints } from "#src/services/genshinAssets/world/readSceneTransportPoints";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { LandmarkKind, PointLandmarkKindIdWordMap, RegionIds } from "genshin-world/definitions";

// The landmarks `fitRegionLandmarks` stands where their prefab does, nearer than the point a jump lands at
const prefabLandmarkIds: ReadonlySet<string> = new Set(
  Object.values(DerivedAssetComponentMap).flatMap(({ world }) => world?.regionLandmarks?.map(({ id }) => id) ?? []),
);
// Every region's Teleport Waypoints and statues, written into its data as landmarks of their own kinds in place of the
// Ones an earlier run wrote. Each is paired with the scene's transport point it stands at, from the official map points
// Of the region's own map area. A statue whose prefab places it is left where it stands and takes its
// Point's model, and a region whose map fit is
// Over its bar holds none, so its earlier run's are replaced by none. A dry run counts them and writes nothing
export const fitRegionWaypoints = async ({ isDryRun }: DryRunOptions): Promise<string> => {
  const [{ origin, points, regionFits, transform }, getWorldHeight, transportPoints] = await Promise.all([
    readFittedRegions(),
    readWorldGroundHeight(),
    readSceneTransportPoints(),
  ]);
  const [catalogueRegions, getFloorOffset] = await Promise.all([
    readCatalogueRegions(),
    readFloorOffset(getWorldHeight, origin[1]),
  ]);
  const fittedRegions = new Set(selectFittedRegions(regionFits, [...RegionIds]));
  const reports = await Promise.all(
    Array.from(RegionIds, async (region) => {
      const { data, file } = await readRegionData(region);
      const { areaId, statueKind } = InteractiveMapRegionMap[region];
      const areas = catalogueRegions.find(({ id }) => id === region)?.areas;
      if (!areas) throw new InvalidOperationError(Operation.Read, CATALOGUE_PATH, `has no region ${region}`);
      const mapPoints = points.filter(({ area_id }) => area_id === areaId);
      const paired = (fittedRegions.has(region) ? [LandmarkKind.TeleportWaypoint, statueKind] : []).flatMap((kind) =>
        toPairedLandmarks({ areas, getFloorOffset, kind, mapPoints, origin, region, transform, transportPoints }),
      );
      const landmarks = orderLandmarks([
        ...data.landmarks
          .filter(({ id, kind }) => prefabLandmarkIds.has(id) || !kind || !(kind in PointLandmarkKindIdWordMap))
          .map((landmark) => {
            const point = paired.find(({ id }) => id === landmark.id);
            return point ? { ...landmark, modelId: point.modelId } : landmark;
          }),
        ...paired.filter(({ id }) => !prefabLandmarkIds.has(id)),
      ]);
      await writeRegionData(file, { ...data, landmarks }, { isDryRun });
      const waypointCount = paired.filter(({ kind }) => kind === LandmarkKind.TeleportWaypoint).length;
      return `${region}: ${waypointCount} waypoints and ${paired.length - waypointCount} statues placed`;
    }),
  );
  return isDryRun ? [...reports, "nothing written"].join("\n") : reports.join("\n");
};
