import type { MmdBoneName } from "#src/models/character/MmdBoneName";
import type { Bone, Quaternion } from "three";

export interface PosedBone {
  bone: Bone;
  name: MmdBoneName;
  // The bone's rest world rotation, and its parent's rest taken out of the pose, which a local rotation is written from
  rest: Quaternion;
  restParentInverse: Quaternion;
  // Written each frame in place, the bone's local rotation the pose asks for before the cross-fade
  target: Quaternion;
}
