import type { MapBox } from "#src/models/map/MapBox";

// A region's land as the map lays it: the picture's url and the box of the map it fills
export interface MapRelief extends MapBox {
  regionId: string;
  url: string;
}
