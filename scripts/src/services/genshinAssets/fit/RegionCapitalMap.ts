import type { RegionCapital } from "#src/models/genshinAssets/world/RegionCapital";

import { RegionId } from "genshin-world/definitions";

// Each region's capital: the areas whose waypoints place it, and its landmark. For Natlan it is the first tribe the
// Game enters it through. Snezhnaya's has no landmark, since its lofts draw it
export const RegionCapitalMap: Readonly<Record<RegionId, RegionCapital>> = {
  [RegionId.Fontaine]: { areaNames: ["Court of Fontaine"], landmarkId: "court-of-fontaine" },
  [RegionId.Inazuma]: { areaNames: ["Inazuma City"], landmarkId: "inazuma-city" },
  [RegionId.Liyue]: { areaNames: ["Liyue Harbor"], landmarkId: "liyue-harbor" },
  [RegionId.Mondstadt]: { areaNames: ["Mondstadt"], landmarkId: "mondstadt-city" },
  [RegionId.Natlan]: { areaNames: ['"People of the Springs"'], landmarkId: "people-of-the-springs" },
  [RegionId.NodKrai]: { areaNames: ["Nasha Town"], landmarkId: "nasha-town" },
  [RegionId.Snezhnaya]: { areaNames: ["Snezhnograd"] },
  [RegionId.Sumeru]: { areaNames: ["Sumeru City"], landmarkId: "sumeru-city" },
};
