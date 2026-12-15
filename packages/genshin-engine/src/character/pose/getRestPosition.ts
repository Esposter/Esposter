import type { Vector3 } from "three";

import { Bone } from "three";

// A bone's rest position in the skeleton's frame, carried up its fathers by each one's scale, rotation and offset.
export const getRestPosition = (bone: Bone): Vector3 => {
  const position = bone.position.clone();
  for (let father = bone.parent; father instanceof Bone; father = father.parent)
    position.multiply(father.scale).applyQuaternion(father.quaternion).add(father.position);
  return position;
};
