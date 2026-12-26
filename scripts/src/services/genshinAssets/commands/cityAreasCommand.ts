import type { SubCommandsDef } from "citty";

import { buildCityAreas } from "#src/services/genshinAssets/world/buildCityAreas";
import { getCityStreamName } from "#src/services/genshinAssets/world/getCityStreamName";
import { readCapitalWorldPlace } from "#src/services/genshinAssets/world/readCapitalWorldPlace";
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
    const regionLines = await Promise.all(
      Object.values(RegionId).map(async (region) => {
        const place = await readCapitalWorldPlace(region);
        const area = selectCapitalCityArea(areas, place);
        return `${region}: ${area ? `${getCityStreamName(area.code)}, ${area.placementCount} placements` : "no city area"}`;
      }),
    );
    lines.push(...regionLines);
    console.log(lines.join("\n"));
  },
});
