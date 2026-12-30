import type { LampCone } from "#src/models/lamps/LampCone";

import { Vector3 } from "three";

// How far a lamp may look from level before its square is laid along another axis than the level one
const STEEPEST_LEVEL_SHARE = 0.9;
const UP = new Vector3(0, 1, 0);
const EAST = new Vector3(1, 0, 0);
// The axis the square of a lamp's shadow runs along from left to right, across the way its cone looks, as long as
// Brings a place at the cone's edge, a metre before the lamp, to one. The square's other axis is this one crossed with
// That way
export const getLampShadowSide = ({ direction, outerCosine }: LampCone): Vector3 => {
  const way = new Vector3(...direction);
  const across = Math.abs(way.y) < STEEPEST_LEVEL_SHARE ? UP : EAST;
  return new Vector3().crossVectors(way, across).setLength(outerCosine / Math.sqrt(1 - outerCosine ** 2));
};
