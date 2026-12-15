import type { CharacterLegSupport } from "#src/models/character/CharacterLegSupport";
import type { CharacterPoseRotations } from "#src/models/character/CharacterPoseRotations";
import type { CharacterPoseUpdate } from "#src/models/character/CharacterPoseUpdate";
import type { PoseGait } from "#src/models/character/PoseGait";
import type { Bone, SkinnedMesh } from "three";

import { POSE_GAITS } from "#src/character/pose/constants";
import { getRestPosition } from "#src/character/pose/getRestPosition";
import { MmdBoneName } from "#src/models/character/MmdBoneName";
import { MathUtils, Matrix3, Vector3 } from "three";

const AXIS_X = new Vector3(1, 0, 0);
export const createLegSupport = (
  skinnedMesh: SkinnedMesh,
  findBone: (name: MmdBoneName) => Bone | undefined,
  rotations: CharacterPoseRotations,
): CharacterLegSupport => {
  // Measure once in the rig's forward plane. Leave incomplete chains on the angular gait.
  const center = findBone(MmdBoneName.Center) ?? findBone(MmdBoneName.Lower);
  const scale = skinnedMesh.getWorldScale(new Vector3()).y;
  let sharedCenter = skinnedMesh.animations.length === 0;
  let shortest = Infinity;
  const legs: ((
    gait: PoseGait,
    cycle: number,
    stride: number,
    controlled: CharacterPoseUpdate["checkIsRotationControlled"],
  ) => number)[] = [];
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
      // At midstance the ankle passes directly under the hip. Hold its forward position through support.
      // Then ease it forward one stride during swing with matching velocities at lift and landing.
      const phase = (cycle + offset) % 1;
      const half = gait.stanceShare / 2;
      const swing = MathUtils.clamp((phase - half) / (1 - gait.stanceShare), 0, 1);
      const forward = stride * (MathUtils.smoothstep(swing, 0, 1) - phase);
      const bend = gait.kneeBendRadians * Math.sin(Math.PI * swing) ** 2;
      // The bent leg has a known reach and a known angle to the thigh.
      // Invert its forward projection, and cancel both joint turns at the ankle so the sole keeps its rest orientation.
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
    const { kneeBendRadians, legSwingRadians, stanceShare, strideMetres } = gait;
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
    update: (gait, stridePhase, stride, weight, checkIsRotationControlled) => {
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
