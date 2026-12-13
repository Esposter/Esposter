import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";

import { Euler, MathUtils, Quaternion } from "three";

// A camera pose is a YXZ rotation in degrees, and a scene piece takes an XYZ one, so the rotation is converted through
// A quaternion
export const computeCameraRotation = ({ heading, pitch }: WorldCameraPose): [number, number, number] => {
  const quaternion = new Quaternion().setFromEuler(
    new Euler(MathUtils.degToRad(pitch), MathUtils.degToRad(heading), 0, "YXZ"),
  );
  const rotation = new Euler().setFromQuaternion(quaternion, "XYZ");
  return [rotation.x, rotation.y, rotation.z];
};
