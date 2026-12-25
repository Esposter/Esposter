import type { Box3 } from "three";

import {
  WEAPON_MODEL_DROP_SHARE,
  WEAPON_MODEL_MIDDLE_SHARE,
  WEAPON_MODEL_VIEW_HEIGHT,
} from "#src/services/weapon/constants";
import { Vector3 } from "three";

// Where a weapon's model stands before the camera it is hung in front of, from the box its mesh fills: the offset that
// Takes the point it hangs about to the origin it is turned about, its longest side scaled to the share of the frame's
// Height given, and its place under the frame's middle. The mesh lies along z, its tip on the negative side
export const computeWeaponModelPose = (
  box: Box3,
  lengthShare: number,
): { offset: [number, number, number]; position: [number, number, number]; scale: number } => {
  const length = WEAPON_MODEL_VIEW_HEIGHT * lengthShare;
  const centre = box.getCenter(new Vector3());
  const size = box.getSize(new Vector3());
  return {
    offset: [-centre.x, -centre.y, -(box.min.z + size.z * WEAPON_MODEL_MIDDLE_SHARE)],
    position: [0, -length * WEAPON_MODEL_DROP_SHARE, 0],
    scale: length / Math.max(size.x, size.y, size.z),
  };
};
