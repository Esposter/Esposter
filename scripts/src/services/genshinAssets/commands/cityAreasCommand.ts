import type { SubCommandsDef } from "citty";

import { buildCityAreas } from "#src/services/genshinAssets/world/buildCityAreas";
import { computeWaypointsPlace } from "#src/services/genshinAssets/world/computeWaypointsPlace";
import { getCityStreamName } from "#src/services/genshinAssets/world/getCityStreamName";
import { readCapitalWaypoints } from "#src/services/genshinAssets/world/readCapitalWaypoints";
import { selectCapitalCityArea } from "#src/services/genshinAssets/world/selectCapitalCityArea";
import { defineCommand } from "citty";
import { RegionId } from "genshin-world/definitions";

export const cityAreasCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description:
      "Read every city area's placement extent and centroid from the install, cached per game version, and print the city area each region's capital selects",
    name: "city-areas",
  },
  run: async () => {
    const { areas, candidateCount, gameVersion } = await buildCityAreas();
    const lines = [`${candidateCount} city area candidates, ${areas.length} with placements, game ${gameVersion}`];
    const capitalWaypoints = await readCapitalWaypoints(Object.values(RegionId));
    for (const [region, waypoints] of capitalWaypoints) {
      const area = selectCapitalCityArea(areas, computeWaypointsPlace(waypoints));
      lines.push(
        `${region}: ${area ? `${getCityStreamName(area.code)}, ${area.placementCount} placements` : "no city area"}`,
      );
    }
    console.log(lines.join("\n"));
  },
});
