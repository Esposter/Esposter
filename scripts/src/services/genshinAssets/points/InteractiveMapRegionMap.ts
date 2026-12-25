import type { InteractiveMapRegion } from "#src/models/genshinAssets/points/InteractiveMapRegion";

import { LandmarkKind, OculusKind, RegionId } from "genshin-world/definitions";

// Each region's place on the official map: the map's area it lies in and its Oculi by label, with the wiki's count.
// Area 1 holds Mondstadt's sixty-six Anemoculi, and the other areas are named by the element they hold.
// The wiki gives Fontaine's, Natlan's and Nod-Krai's Oculi each as 271, the figure its Sumeru line gives too.
// So a shortfall there is the wiki's to settle, not a fit's.
// The map files Nod-Krai's Statues of the New Moon under the Statue of The Seven's label
export const InteractiveMapRegionMap: Readonly<Record<RegionId, InteractiveMapRegion>> = {
  [RegionId.Fontaine]: {
    areaId: 8,
    oculus: { count: 271, kind: OculusKind.Hydroculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.Inazuma]: {
    areaId: 3,
    oculus: { count: 181, kind: OculusKind.Electroculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.Liyue]: {
    areaId: 2,
    oculus: { count: 131, kind: OculusKind.Geoculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.Mondstadt]: {
    areaId: 1,
    oculus: { count: 66, kind: OculusKind.Anemoculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.Natlan]: {
    areaId: 11,
    oculus: { count: 271, kind: OculusKind.Pyroculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.NodKrai]: {
    areaId: 13,
    oculus: { count: 271, kind: OculusKind.Lunoculus },
    statueKind: LandmarkKind.StatueOfTheNewMoon,
  },
  [RegionId.Snezhnaya]: {
    areaId: 16,
    oculus: { count: 140, kind: OculusKind.Cryoculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
  [RegionId.Sumeru]: {
    areaId: 4,
    oculus: { count: 271, kind: OculusKind.Dendroculus },
    statueKind: LandmarkKind.StatueOfTheSeven,
  },
};
