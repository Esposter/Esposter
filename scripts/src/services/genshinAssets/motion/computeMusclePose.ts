import type { MuscleChoice, MuscleRig } from "#src/models/genshinAssets/motion/MuscleConversion";

import { BONE_MUSCLES } from "#src/services/genshinAssets/motion/constants";
import { HUMANOID_BONE_NAMES } from "#src/services/genshinAssets/shared/constants";
import { Quaternion, Vector3 } from "three";

// A muscle's angle on one axis: its value reaches the axis's maximum above zero and its minimum below, then the sign
const computeAxisAngle = (value: number, minimum: number, maximum: number, sign: number): number =>
  (value >= 0 ? value * maximum : value * -minimum) * sign;
const AXIS_VECTORS: Record<string, Vector3> = {
  X: new Vector3(1, 0, 0),
  Y: new Vector3(0, 1, 0),
  Z: new Vector3(0, 0, 1),
};
const AXIS_INDEXES: Record<string, number> = { X: 0, Y: 1, Z: 2 };
// The rotation of a bone's three angles in its composition: Euler angles about each axis in the order the letters name,
// Or, for RV, one rotation about the vector the angles make
const composeAngles = (angles: number[], order: string): Quaternion => {
  if (order === "RV") {
    const length = Math.hypot(...angles);
    if (length === 0) return new Quaternion();
    const vector = new Vector3(...angles).divideScalar(length);
    return new Quaternion().setFromAxisAngle(vector, length);
  }
  const rotation = new Quaternion();
  for (const letter of order) {
    const axisIndex = AXIS_INDEXES[letter] ?? 0;
    const turn = new Quaternion().setFromAxisAngle(AXIS_VECTORS[letter] ?? new Vector3(), angles[axisIndex] ?? 0);
    rotation.multiply(turn);
  }
  return rotation;
};
// A humanoid bone's local rotation for the values of its muscles, in the slot order of BONE_MUSCLES: the pre rotation,
// The composition of the angles, then the inverse of the post rotation
export const computeBoneRotation = (
  rig: MuscleRig,
  name: string,
  values: number[],
  choice: MuscleChoice,
): Quaternion => {
  const bone = rig.bones[name];
  if (!bone) return new Quaternion();
  const angles = [0, 0, 0];
  for (const [slot, value] of values.entries()) {
    const axis = choice.axes[slot] ?? 0;
    angles[axis] = computeAxisAngle(value, bone.minimum[axis] ?? 0, bone.maximum[axis] ?? 0, bone.sign[axis] ?? 1);
  }
  const pre = new Quaternion(...bone.preRotation);
  const post = new Quaternion(...bone.postRotation);
  return pre.multiply(composeAngles(angles, choice.order)).multiply(post.invert());
};
export interface MusclePose {
  centre: Vector3;
  positions: Vector3[];
  rotations: Quaternion[];
}
// The rig posed by its muscle values: each node's world transform from its parent's, with the rest rotation for every
// Node no muscle choice drives, and the centre of mass over the humanoid bones' masses
export const computeMusclePose = (
  rig: MuscleRig,
  muscles: number[],
  choices: Record<string, MuscleChoice>,
): MusclePose => {
  const localRotations = new Map<number, Quaternion>();
  for (const [name, choice] of Object.entries(choices)) {
    const bone = rig.bones[name];
    const boneMuscles = (BONE_MUSCLES[name] ?? []).map((muscle) => muscles[muscle] ?? 0);
    if (bone) localRotations.set(bone.node, computeBoneRotation(rig, name, boneMuscles, choice));
  }
  const positions: Vector3[] = [];
  const rotations: Quaternion[] = [];
  for (const [node, parent] of rig.parents.entries()) {
    const rest = rig.rest[node];
    const local = localRotations.get(node) ?? new Quaternion(...(rest?.rotation ?? [0, 0, 0, 1]));
    const offset = new Vector3(...(rest?.position ?? [0, 0, 0]));
    const parentPosition = positions[parent];
    const parentRotation = rotations[parent];
    if (!parentPosition || !parentRotation) {
      positions[node] = offset;
      rotations[node] = local;
      continue;
    }
    positions[node] = parentPosition.clone().add(offset.applyQuaternion(parentRotation));
    rotations[node] = parentRotation.clone().multiply(local);
  }
  const centre = new Vector3();
  let mass = 0;
  for (const name of HUMANOID_BONE_NAMES) {
    const bone = rig.bones[name];
    const position = bone ? positions[bone.node] : undefined;
    if (!bone || !position) continue;
    centre.add(position.clone().multiplyScalar(bone.mass));
    mass += bone.mass;
  }
  return { centre: centre.divideScalar(mass), positions, rotations };
};
