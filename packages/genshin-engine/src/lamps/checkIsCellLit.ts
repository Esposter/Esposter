import type { Lamp } from "#src/models/lamps/Lamp";

import { LAMP_CELL_SIZE } from "#src/lamps/constants";

const HALF_CELL = LAMP_CELL_SIZE / 2;
// How far a cube's corners stand from its middle
const CELL_RADIUS = HALF_CELL * Math.sqrt(3);
// Whether any of a cube may be lit by a lamp, given the way from the lamp to its middle: its nearest point lies within
// The lamp's reach, and the ball round it touches the lamp's cone
export const checkIsCellLit = ({ cone, reach }: Lamp, x: number, y: number, z: number): boolean => {
  const nearestX = Math.max(Math.abs(x) - HALF_CELL, 0);
  const nearestY = Math.max(Math.abs(y) - HALF_CELL, 0);
  const nearestZ = Math.max(Math.abs(z) - HALF_CELL, 0);
  if (nearestX * nearestX + nearestY * nearestY + nearestZ * nearestZ >= reach * reach) return false;
  if (!cone) return true;
  const { direction } = cone;
  const along = x * direction[0] + y * direction[1] + z * direction[2];
  const squaredDistance = x * x + y * y + z * z;
  const distance = Math.sqrt(squaredDistance);
  if (along >= cone.outerCosine * distance) return true;
  const across = Math.sqrt(Math.max(squaredDistance - along * along, 0));
  const outerSine = Math.sqrt(Math.max(1 - cone.outerCosine * cone.outerCosine, 0));
  // The cone's side starts at the lamp, so a middle that lies behind that start is nearest the lamp itself
  const isNearestSide = cone.outerCosine * along + outerSine * across > 0;
  return (isNearestSide ? cone.outerCosine * across - outerSine * along : distance) <= CELL_RADIUS;
};
