import type { LandmarkKind, OculusKind } from "genshin-world";

// A region's place on the official map: the map's area it lies in, its Oculi by kind and the wiki's count, and the kind
// Of statue the map's statue label marks there
export interface InteractiveMapRegion {
  areaId: number;
  oculus: { count: number; kind: OculusKind };
  statueKind: typeof LandmarkKind.StatueOfTheNewMoon | typeof LandmarkKind.StatueOfTheSeven;
}
