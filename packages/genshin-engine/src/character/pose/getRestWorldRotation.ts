import { Bone, Quaternion } from "three";

// A bone's rest world rotation, read up its fathers from the rest pose the bones hold when the poser is made.
// It is turned by the raise of the arm it is or hangs from, so an arm's chain rests in the T its pose is lowered from
export const getRestWorldRotation = (bone: Bone, armRaises: ReadonlyMap<Bone, Quaternion>): Quaternion => {
  const rotation = new Quaternion();
  let raise: Quaternion | undefined;
  for (let father: Bone["parent"] = bone; father instanceof Bone; father = father.parent) {
    rotation.premultiply(father.quaternion);
    raise ??= armRaises.get(father);
  }
  return raise ? rotation.premultiply(raise) : rotation;
};
