import type { CharacterBoneNameMap } from "#src/models/character/CharacterBoneNameMap";
import type { CharacterPoseInput } from "#src/models/character/CharacterPoseInput";
import type { CharacterPoser } from "#src/models/character/CharacterPoser";
import type { PosedBone } from "#src/models/character/PosedBone";
import type { SkinnedMesh } from "three";

import { advanceStridePhase } from "#src/character/pose/advanceStridePhase";
import { computeCharacterPose } from "#src/character/pose/computeCharacterPose";
import { MMD_BONE_NAME_MAP, POSE_ARM_CHAINS, POSE_CROSSFADE_SECONDS, POSE_GAITS } from "#src/character/pose/constants";
import { createCharacterPoseRotations } from "#src/character/pose/createCharacterPoseRotations";
import { createLegSupport } from "#src/character/pose/createLegSupport";
import { getRestPosition } from "#src/character/pose/getRestPosition";
import { getRestWorldRotation } from "#src/character/pose/getRestWorldRotation";
import { MmdBoneName } from "#src/models/character/MmdBoneName";
import { LocomotionState } from "#src/models/locomotion/LocomotionState";
import { Bone, MathUtils, Quaternion, Vector3 } from "three";

// Drives a model's standard bones from its body's state, once per frame. The pose is written in each bone's rest frame,
// So a model whose bones rest turned, as the game's do, holds the same pose as a PMX model whose rests are the
// Identity, and each arm's rest is taken raised to the T, so a model resting in an A-pose holds the same pose as one in
// The T. The name map gives each standard bone its model's own bone, and a bone the model lacks is skipped. A state's
// Pose cross-fades from the pose the bones held when the state began. The rotations and the targets are allocated once,
// And the frame writes the bones in place, so no frame allocates a quaternion
export const createCharacterPoser = (
  skinnedMesh: SkinnedMesh,
  boneNameMap: CharacterBoneNameMap = MMD_BONE_NAME_MAP,
): CharacterPoser => {
  const findBone = (name: MmdBoneName): Bone | undefined => {
    const boneName = boneNameMap[name];
    return boneName === undefined ? undefined : skinnedMesh.skeleton.getBoneByName(boneName);
  };
  // The turn about each shoulder that lays its elbow along the T, read once from where the rest pose holds the two
  const armRaises = new Map<Bone, Quaternion>();
  for (const { arm, elbow, tDirection } of POSE_ARM_CHAINS) {
    const armBone = findBone(arm);
    const elbowBone = findBone(elbow);
    if (!armBone || !elbowBone) continue;
    const restDirection = getRestPosition(elbowBone).sub(getRestPosition(armBone)).normalize();
    armRaises.set(armBone, new Quaternion().setFromUnitVectors(restDirection, new Vector3(...tDirection)));
  }
  const posedBones: PosedBone[] = [];
  for (const name of Object.values(MmdBoneName)) {
    const bone = findBone(name);
    if (!bone) continue;
    const restParentInverse =
      bone.parent instanceof Bone ? getRestWorldRotation(bone.parent, armRaises).invert() : new Quaternion();
    posedBones.push({
      bone,
      name,
      rest: getRestWorldRotation(bone, armRaises),
      restParentInverse,
      target: new Quaternion(),
    });
  }
  const rotations = createCharacterPoseRotations();
  const support = createLegSupport(skinnedMesh, findBone, rotations);
  const fromRotations = createCharacterPoseRotations();
  // The input the pose is drawn from, held here and written in place each frame
  const poseInput: CharacterPoseInput = { elapsed: 0, state: LocomotionState.Idle, stridePhase: 0 };
  let elapsed = 0;
  let previousState: LocomotionState | undefined;
  let stridePhase = 0;
  return {
    dispose: support.dispose,
    update: ({ checkIsRotationControlled, delta, phase: { state, stateSeconds }, travelMetres }) => {
      if (state !== previousState) {
        support.beginTransition();
        for (const { bone, name } of posedBones) fromRotations[name].copy(bone.quaternion);
        previousState = state;
      }
      elapsed += delta;
      const gait = POSE_GAITS[state];
      const stride = gait ? (support.strides.get(gait) ?? 0) : 0;
      if (stride > 0) stridePhase = advanceStridePhase(stridePhase, travelMetres, stride);
      poseInput.elapsed = elapsed;
      poseInput.state = state;
      poseInput.stridePhase = stridePhase;
      computeCharacterPose(poseInput, rotations);
      const weight = MathUtils.smoothstep(stateSeconds, 0, POSE_CROSSFADE_SECONDS);
      support.update(gait, stridePhase, stride, weight, checkIsRotationControlled);
      for (const { bone, name, rest, restParentInverse, target } of posedBones) {
        if (checkIsRotationControlled?.(bone)) continue;
        target.copy(restParentInverse).multiply(rotations[name]).multiply(rest);
        bone.quaternion.copy(fromRotations[name]).slerp(target, weight);
      }
    },
  };
};
