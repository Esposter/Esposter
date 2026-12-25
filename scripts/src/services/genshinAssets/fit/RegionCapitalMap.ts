import type { RegionCapital } from "#src/models/genshinAssets/world/RegionCapital";

import { RegionId } from "genshin-world/definitions";

// Each region's first landmark by its region data file's id, and the areas whose waypoints place it: the capital, or
// For Natlan, the first tribe the game enters it through. Each capital's city areas are found by its place
// (`selectCityAreasInView`). Snezhnaya's has none, since its capital is drawn from its own lofts
export const RegionCapitalMap: Readonly<Record<RegionId, RegionCapital | undefined>> = {
  [RegionId.Fontaine]: { areaNames: ["Court of Fontaine"], landmarkId: "court-of-fontaine" },
  [RegionId.Inazuma]: { areaNames: ["Inazuma City"], landmarkId: "inazuma-city" },
  [RegionId.Liyue]: { areaNames: ["Liyue Harbor"], landmarkId: "liyue-harbor" },
  [RegionId.Mondstadt]: { areaNames: ["Mondstadt"], landmarkId: "mondstadt-city" },
  [RegionId.Natlan]: { areaNames: ['"People of the Springs"'], landmarkId: "people-of-the-springs" },
  [RegionId.NodKrai]: { areaNames: ["Nasha Town"], landmarkId: "nasha-town" },
  [RegionId.Snezhnaya]: undefined,
  [RegionId.Sumeru]: { areaNames: ["Sumeru City"], landmarkId: "sumeru-city" },
};
