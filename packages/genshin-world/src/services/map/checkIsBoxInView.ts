import type { MapBox } from "#src/models/map/MapBox";
import type { GroundPoint } from "genshin-engine";

// Whether any of a box lies within a view's reach of its centre either way
export const checkIsBoxInView = ({ maxX, maxZ, minX, minZ }: MapBox, centre: GroundPoint, reach: number): boolean =>
  maxX > centre.x - reach && minX < centre.x + reach && maxZ > centre.z - reach && minZ < centre.z + reach;
