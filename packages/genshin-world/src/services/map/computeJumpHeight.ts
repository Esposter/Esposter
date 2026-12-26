import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { LandmarkCollider } from "genshin-engine";

import { Vector3 } from "three";

// How far over the game's own height the floor is looked for from, in metres, since a floor of ours stands within a
// Step of the game's
const FLOOR_CLEARANCE = 1;
const DOWN = new Vector3(0, -1, 0);
// The height a jump stands the body at: on whatever is built between the ground and the height the game lands at, such
// As a city's street, and on the ground where nothing is. Where something built already fills the place looked from,
// There is no floor to be found under it, and the game's own height is kept
export const computeJumpHeight = (
  { heightOffset, point }: WorldJumpPose,
  getGroundHeight: (x: number, z: number) => number,
  landmarkCollider: Pick<LandmarkCollider, "castSphere">,
  radius: number,
): number => {
  const groundHeight = getGroundHeight(point.x, point.z);
  const reach = Math.max(heightOffset, 0) + FLOOR_CLEARANCE;
  const origin = new Vector3(point.x, groundHeight + radius + reach, point.z);
  const travelled = landmarkCollider.castSphere(origin, DOWN, reach, radius);
  return groundHeight + (travelled === undefined ? Math.max(heightOffset, 0) : reach - travelled);
};
