import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";
import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";
import type { RegionId } from "genshin-world/definitions";

import { RegionCapitalMap } from "#src/services/genshinAssets/fit/RegionCapitalMap";
import { WORLD_AREAS_TABLE_NAME } from "#src/services/genshinAssets/shared/constants";
import { readSceneTransportPoints } from "#src/services/genshinAssets/world/readSceneTransportPoints";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { GameLanguage } from "genshin-text";

// The waypoints the game's area table files under each region's capital's areas, a waypoint being a point of the kind
// Windrise's statue is, with the scene's points and the area table read once for all the regions. A capital with no
// Waypoint is an error, since nothing else places it
export const readCapitalWaypoints = async (
  regions: readonly RegionId[],
): Promise<Map<RegionId, SceneTransportPoint[]>> => {
  const textMap = readTextMap(GameLanguage.English);
  const areas = readExcelTable<WorldArea>(WORLD_AREAS_TABLE_NAME);
  const transportPoints = await readSceneTransportPoints();
  return new Map(
    regions.map((region) => {
      const { areaNames } = RegionCapitalMap[region];
      const capitalAreaNames = new Set(areaNames);
      const areaIds = new Set(
        areas
          .filter(({ areaNameTextMapHash }) => capitalAreaNames.has(textMap.get(String(areaNameTextMapHash)) ?? ""))
          .map(({ areaID2 }) => areaID2),
      );
      const waypoints = transportPoints.filter(({ area }) => area !== undefined && areaIds.has(area));
      if (waypoints.length === 0)
        throw new InvalidOperationError(Operation.Read, region, `has no waypoint in ${areaNames.join(", ")}`);
      return [region, waypoints];
    }),
  );
};
