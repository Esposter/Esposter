import type { GroundPoint, WaterSurface } from "genshin-engine";
import type { Resident } from "genshin-world";

// A region's data file as the fit and the residents write it: its landmarks and its residents, the waters it
// Has of its own, and every other field kept as the file holds it
export type RegionDataFile = {
  landmarks: { areaId: string; id: string; kind?: string; position: GroundPoint }[];
  residents?: Resident[];
  waters?: WaterSurface[];
} & Record<string, unknown>;
