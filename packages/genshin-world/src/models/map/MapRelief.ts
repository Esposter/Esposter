import type { TerrainBounds } from "genshin-engine";

// A region's land as the map lays it: the picture's url and the box of the map it fills
export interface MapRelief extends TerrainBounds {
  regionId: string;
  url: string;
}
