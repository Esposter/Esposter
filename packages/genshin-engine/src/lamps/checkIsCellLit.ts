import type { Lamp } from "#src/models/lamps/Lamp";

import { LAMP_CELL_SIZE } from "#src/lamps/constants";
import { MathUtils } from "three";

const HALF_CELL = LAMP_CELL_SIZE / 2;
// How far a cube's corners stand from its middle
const CELL_RADIUS = HALF_CELL * Math.sqrt(3);
// Whether any of a cube may be lit by a lamp, given the way from the lamp to its middle: its nearest point lies within
// The lamp's reach, and the ball round it touches the lamp's cone
export const checkIsCellLit = ({ cone, reach }: Lamp, x: number, y: number, z: number): boolean => {
  const nearestSquared =
    Math.max(Math.abs(x) - HALF_CELL, 0) ** 2 +
    Math.max(Math.abs(y) - HALF_CELL, 0) ** 2 +
    Math.max(Math.abs(z) - HALF_CELL, 0) ** 2;
  if (nearestSquared >= reach ** 2) return false;
  if (!cone) return true;
  const [directionX, directionY, directionZ] = cone.direction;
  const along = x * directionX + y * directionY + z * directionZ;
  const distance = Math.hypot(x, y, z);
  if (along >= cone.outerCosine * distance) return true;
  const across = Math.sqrt(Math.max(distance ** 2 - along ** 2, 0));
  const outerSine = Math.sqrt(1 - MathUtils.clamp(cone.outerCosine, -1, 1) ** 2);
  // The cone's side starts at the lamp, so a middle that lies behind that start is nearest the lamp itself
  const isNearestSide = cone.outerCosine * along + outerSine * across > 0;
  return (isNearestSide ? cone.outerCosine * across - outerSine * along : distance) <= CELL_RADIUS;
};
