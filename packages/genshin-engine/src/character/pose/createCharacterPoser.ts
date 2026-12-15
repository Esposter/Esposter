import type { PoseGait } from "#src/character/pose/constants";
import type { CharacterBoneNameMap } from "#src/models/character/CharacterBoneNameMap";
import type { CharacterPoseInput } from "#src/models/character/CharacterPoseInput";
import type { CharacterPoseRotations } from "#src/models/character/CharacterPoseRotations";
import type { LocomotionPhase } from "#src/models/locomotion/LocomotionPhase";
import type { SkinnedMesh } from "three";

import { advanceStridePhase } from "#src/character/pose/advanceStridePhase";
import { computeCharacterPose } from "#src/character/pose/computeCharacterPose";
import { MMD_BONE_NAME_MAP, POSE_ARM_CHAINS, POSE_CROSSFADE_SECONDS, POSE_GAITS } from "#src/character/pose/constants";
import { createCharacterPoseRotations } from "#src/character/pose/createCharacterPoseRotations";
import { MmdBoneName } from "#src/models/character/MmdBoneName";
import { LocomotionState } from "#src/models/locomotion/LocomotionState";
import { Bone, MathUtils, Matrix3, Quaternion, Vector3 } from "three";

export interface CharacterPoser {
  dispose: () => void;
  update: (update: CharacterPoseUpdate) => void;
}
interface CharacterPoseUpdate {
  checkIsRotationControlled?: ((bone: Bone) => boolean) | undefined;
  delta: number;
  phase: LocomotionPhase;
  travelMetres: number;
}
type PoseLeg = (
  gait: PoseGait,
  cycle: number,
  stride: number,
  controlled: CharacterPoseUpdate["checkIsRotationControlled"],
) => number;
interface PosedBone {
  bone: Bone;
  name: MmdBoneName;
  // The bone's rest world rotation, and its parent's rest taken out of the pose, which a local rotation is written from
  rest: Quaternion;
  restParentInverse: Quaternion;
  // Written each frame in place, the bone's local rotation the pose asks for before the cross-fade
  target: Quaternion;
}
// A bone's rest world rotation, read up its fathers from the rest pose the bones hold when the poser is made, turned by
// The raise of the arm it is or hangs from, so an arm's chain rests in the T its pose is lowered from
const getRestWorldRotation = (bone: Bone, armRaises: ReadonlyMap<Bone, Quaternion>): Quaternion => {
  const rotation = new Quaternion();
  let raise: Quaternion | undefined;
  for (let father: Bone["parent"] = bone; father instanceof Bone; father = father.parent) {
    rotation.premultiply(father.quaternion);
    raise ??= armRaises.get(father);
  }
  return raise ? rotation.premultiply(raise) : rotation;
};
// A bone's rest position in the skeleton's frame, carried up its fathers as each one's scale, rotation and offset place
// It
const getRestPosition = (bone: Bone): Vector3 => {
  const position = bone.position.clone();
  for (let father = bone.parent; father instanceof Bone; father = father.parent)
    position.multiply(father.scale).applyQuaternion(father.quaternion).add(father.position);
  return position;
};
const AXIS_X = new Vector3(1, 0, 0);
const createLegSupport = (
  skinnedMesh: SkinnedMesh,
  findBone: (name: MmdBoneName) => Bone | undefined,
  rotations: CharacterPoseRotations,
) => {
  // Measure once in the rig's forward plane. Leave incomplete chains on the angular gait.
  const center = findBone(MmdBoneName.Center) ?? findBone(MmdBoneName.Lower);
  const scale = skinnedMesh.getWorldScale(new Vector3()).y;
  let sharedCenter = skinnedMesh.animations.length === 0;
  let shortest = Infinity;
  const legs: PoseLeg[] = [];
  for (const [hip, knee, ankle, offset] of [
    [MmdBoneName.LeftLeg, MmdBoneName.LeftKnee, MmdBoneName.LeftAnkle, 0.5],
    [MmdBoneName.RightLeg, MmdBoneName.RightKnee, MmdBoneName.RightAnkle, 0],
  ] as const) {
    const thigh = findBone(hip);
    const shin = findBone(knee);
    const foot = findBone(ankle);
    if (!thigh || !shin || !foot || shin.parent !== thigh || foot.parent !== shin) continue;
    const pivot = getRestPosition(shin);
    const upper = pivot.clone().sub(getRestPosition(thigh));
    const lower = getRestPosition(foot).sub(pivot);
    const upperLength = Math.hypot(upper.y, upper.z) * scale;
    const lowerLength = Math.hypot(lower.y, lower.z) * scale;
    if (upperLength <= 0 || lowerLength <= 0) continue;
    if (!center?.getObjectById(thigh.id)) sharedCenter = false;
    shortest = Math.min(shortest, upperLength + lowerLength);
    const restHeight = -(upper.y + lower.y) * scale;
    const upperRest = Math.atan2(-upper.z, -upper.y);
    const lowerRest = Math.atan2(-lower.z, -lower.y);
    legs.push((gait, cycle, stride, controlled) => {
      if (controlled && (controlled(thigh) || controlled(shin) || controlled(foot))) return 0;
      // At midstance the ankle passes directly under the hip. Hold its forward position through support, then
      // Ease it forward one stride during swing with matching velocities at lift and landing.
      const phase = (cycle + offset) % 1;
      const half = gait.stanceShare / 2;
      const swing = MathUtils.clamp((phase - half) / (1 - gait.stanceShare), 0, 1);
      const forward = stride * (MathUtils.smoothstep(swing, 0, 1) - phase);
      const bend = gait.kneeBendRadians * Math.sin(Math.PI * swing) ** 2;
      // The bent leg has a known reach and a known angle to the thigh. Invert its forward projection
      // And cancel both joint turns at the ankle so the sole keeps its rest orientation.
      const down = upperLength + lowerLength * Math.cos(bend);
      const back = lowerLength * Math.sin(bend);
      const reach = Math.hypot(down, back);
      const pitch = -Math.asin(MathUtils.clamp(forward / reach, -1, 1));
      const thighTurn = pitch - Math.atan2(back, down) - upperRest;
      const kneeTurn = bend + upperRest - lowerRest;
      rotations[hip].setFromAxisAngle(AXIS_X, thighTurn);
      rotations[knee].setFromAxisAngle(AXIS_X, kneeTurn);
      rotations[ankle].setFromAxisAngle(AXIS_X, -thighTurn - kneeTurn);
      return restHeight - reach * Math.cos(pitch);
    });
  }
  const strides = new Map<PoseGait, number>();
  for (const gait of Object.values(POSE_GAITS)) {
    const { stanceShare, kneeBendRadians, legSwingRadians, strideMetres } = gait;
    const contactLimit = (2 * Math.sin(legSwingRadians)) / stanceShare;
    // In swing the foot keeps travelling back until the smoothstep derivative 6t(1-t) matches body travel.
    // Bound that furthest offset by the reach even at full knee bend (shortest for equal segments).
    const swingShare = 1 - stanceShare;
    const turn = (1 - Math.sqrt(1 - (2 * swingShare) / 3)) / 2;
    const furthest = stanceShare / 2 + turn * swingShare - MathUtils.smoothstep(turn, 0, 1);
    const swingLimit = Math.cos(kneeBendRadians / 2) / furthest;
    strides.set(gait, Math.min(strideMetres, shortest * Math.min(contactLimit, swingLimit)));
  }
  // Only a shared pelvis on a procedural rig can move vertically without overwriting a supplied track.
  const pelvis = sharedCenter && legs.length === 2 ? center : undefined;
  const restPosition = pelvis?.position.clone();
  const downPerMetre = new Vector3(0, -1, 0);
  if (pelvis?.parent) {
    pelvis.parent.updateWorldMatrix(true, false);
    downPerMetre.applyMatrix3(new Matrix3().setFromMatrix4(pelvis.parent.matrixWorld).invert());
  }
  let drop = 0;
  let fromDrop = 0;
  return {
    beginTransition: () => {
      fromDrop = drop;
    },
    dispose: () => {
      if (pelvis && restPosition) pelvis.position.copy(restPosition);
    },
    strides,
    update: (
      gait: PoseGait | undefined,
      stridePhase: number,
      stride: number,
      weight: number,
      checkIsRotationControlled: CharacterPoseUpdate["checkIsRotationControlled"],
    ) => {
      let targetDrop = 0;
      if (gait && legs.length > 0) {
        const cycle = stridePhase / (2 * Math.PI);
        targetDrop = Infinity;
        for (const poseLeg of legs)
          targetDrop = Math.min(targetDrop, poseLeg(gait, cycle, stride, checkIsRotationControlled));
        // The lower foot supports the body. Ease the pelvis back up between contacts in a running gait.
        if (gait.stanceShare < 0.5) {
          const step = (cycle * 2) % 1;
          targetDrop *= 1 - MathUtils.smoothstep(Math.min(step, 1 - step), gait.stanceShare, 0.5);
        }
      }

      if (pelvis && restPosition) {
        drop = MathUtils.lerp(fromDrop, targetDrop, weight);
        pelvis.position.copy(restPosition).addScaledVector(downPerMetre, drop);
      }
    },
  };
};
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
