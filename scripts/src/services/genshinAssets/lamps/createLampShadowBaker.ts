import type { LampCone, PlacedGeometry } from "genshin-engine";

import { rasterizeNearestDepths } from "#src/services/genshinAssets/lamps/rasterizeNearestDepths";
import { getLampShadowSide, LAMP_SHADOW_SIZE } from "genshin-engine";
import { Sphere, Vector3 } from "three";

interface Caster {
  // The ball round the copy, in the frame it is placed in
  ball: Sphere;
  indices: ArrayLike<number>;
  // The copy's corners in the frame it is placed in, three numbers each
  places: Float32Array;
}

interface ShadowedLamp {
  cone: LampCone;
  // How near the lamp a thing must stand to be passed over, such as the lantern it hangs in, in metres
  near: number;
  position: readonly [x: number, y: number, z: number];
  reach: number;
}
// How many steps a shadow's texel tells the lamp's reach in
const STEP_COUNT = 255;
const toCaster = ({ geometry }: PlacedGeometry, matrix: PlacedGeometry["matrices"][number]): Caster => {
  const corners = geometry.getAttribute("position");
  const places = new Float32Array(corners.count * 3);
  const corner = new Vector3();
  for (let index = 0; index < corners.count; index++)
    corner
      .fromBufferAttribute(corners, index)
      .applyMatrix4(matrix)
      .toArray(places, index * 3);
  const indices = geometry.getIndex()?.array ?? corners.array.keys().toArray();
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return {
    ball: (geometry.boundingSphere ?? new Sphere()).clone().applyMatrix4(matrix),
    // A copy that mirrors its part turns each face over, so its corners are read the other way round
    indices: matrix.determinant() < 0 ? indices.toReversed() : indices,
    places,
  };
};
// Draws what stands in the way of a lamp's light (`LampShadow`), out of the parts a region stands. As the game's own
// Shadows do, it draws the faces turned to the lamp alone, so a lamp set a little inside a wall shines out of it. A
// Texel's step is the first past the thing in it, so a face does not shade itself
export const createLampShadowBaker = (
  placedGeometries: readonly PlacedGeometry[],
): ((lamp: ShadowedLamp) => Uint8Array) => {
  const casters = placedGeometries.flatMap((placedGeometry) =>
    placedGeometry.matrices.map((matrix) => toCaster(placedGeometry, matrix)),
  );
  return ({ cone, near, position, reach }) => {
    const place = new Vector3(...position);
    const direction = new Vector3(...cone.direction);
    const side = getLampShadowSide(cone);
    const toBall = new Vector3();
    const reachedCasters = casters.filter(({ ball: { center, radius } }) => {
      toBall.subVectors(center, place);
      return toBall.length() < reach + radius && toBall.dot(direction) + radius > near;
    });
    const depths = rasterizeNearestDepths(reachedCasters, {
      direction,
      near,
      place,
      side,
      size: LAMP_SHADOW_SIZE,
      up: new Vector3().crossVectors(side, direction),
    });
    return Uint8Array.from(depths, (depth) => Math.min(Math.ceil((depth / reach) * STEP_COUNT), STEP_COUNT));
  };
};
