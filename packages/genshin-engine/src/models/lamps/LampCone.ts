import type { LampShadow } from "#src/models/lamps/LampShadow";

// The cone a lamp shines down: the way it looks, one metre long, and the cosines of the angles from it within which it
// Is whole and past which it is dark, its light falling straight between them. One with no shadow shines through
// Whatever stands in its way
export interface LampCone {
  direction: readonly [x: number, y: number, z: number];
  innerCosine: number;
  outerCosine: number;
  shadow?: LampShadow | undefined;
}
