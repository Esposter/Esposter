import type { Box3 } from "three";

import {
  WEAPON_MODEL_CAMERA_DISTANCE,
  WEAPON_MODEL_CAMERA_FOV,
  WEAPON_MODEL_DROP_SHARE,
  WEAPON_MODEL_LENGTH_SHARE,
  WEAPON_MODEL_MIDDLE_SHARE,
} from "#src/services/weapon/constants";
import { MathUtils, Vector3 } from "three";

// Where a weapon's model stands before the weapon screen's camera, from the box its mesh fills: the offset that takes
// The point it hangs about to the origin it is turned about, its longest side scaled to the length the game draws a
// Blade at, and its place under the frame's middle. The mesh lies along z, its tip on the negative side
export const computeWeaponModelPose = (
  box: Box3,
): { offset: [number, number, number]; position: [number, number, number]; scale: number } => {
  const viewHeight = 2 * WEAPON_MODEL_CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(WEAPON_MODEL_CAMERA_FOV) / 2);
  const centre = box.getCenter(new Vector3());
  const size = box.getSize(new Vector3());
  return {
    offset: [-centre.x, -centre.y, -(box.min.z + size.z * WEAPON_MODEL_MIDDLE_SHARE)],
    position: [0, -viewHeight * WEAPON_MODEL_DROP_SHARE, 0],
    scale: (viewHeight * WEAPON_MODEL_LENGTH_SHARE) / Math.max(size.x, size.y, size.z),
  };
};
