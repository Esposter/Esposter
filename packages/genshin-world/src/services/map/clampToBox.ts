import type { MapBox } from "#src/models/map/MapBox";
import type { GroundPoint } from "genshin-engine";

import { MathUtils } from "three";

// The place in a box nearest to the one given
export const clampToBox = ({ x, z }: GroundPoint, { maxX, maxZ, minX, minZ }: MapBox): GroundPoint => ({
  x: MathUtils.clamp(x, minX, maxX),
  z: MathUtils.clamp(z, minZ, maxZ),
});
