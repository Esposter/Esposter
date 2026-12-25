import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";
import type { MeshPose } from "#src/models/genshinAssets/fit/MeshPose";
import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";

import { FULL_TURN } from "#src/services/genshinAssets/fit/constants";
import { findBestShift } from "#src/services/genshinAssets/fit/findBestShift";
import { projectMesh } from "#src/services/genshinAssets/fit/projectMesh";
import { scoreIconPose } from "#src/services/genshinAssets/fit/scoreIconPose";
import {
  WEAPON_ICON_CANDIDATE_COUNT,
  WEAPON_ICON_REFINE_ROUNDS,
  WEAPON_ICON_ROLL_COUNT,
} from "#src/services/genshinAssets/weapons/constants";
import { Quaternion, Vector3 } from "three";

const TOWARD_VIEWER = new Vector3(0, 0, 1);
// What each round of the refining shrinks its steps by
const STEP_SHRINK = 0.65;
// The most steps one way a round takes along one part of the pose
const MAX_STEPS = 4;
const turnPose = (axis: Vector3, angle: number) => {
  const step = new Quaternion();
  return (pose: MeshPose, size: number): MeshPose => ({
    ...pose,
    turn: step
      .setFromAxisAngle(axis, angle * size)
      .clone()
      .multiply(pose.turn),
  });
};
// Each part of a pose with the step its refining starts at, a share of the icon's width or an angle in radians
const POSE_STEPS: readonly ((pose: MeshPose, size: number) => MeshPose)[] = [
  (pose, size) => ({ ...pose, x: pose.x + 0.03 * size }),
  (pose, size) => ({ ...pose, y: pose.y + 0.03 * size }),
  (pose, size) => ({ ...pose, scale: pose.scale * (1 + 0.06 * size) }),
  turnPose(TOWARD_VIEWER, 0.09),
  turnPose(new Vector3(1, 0, 0), 0.15),
  turnPose(new Vector3(0, 1, 0), 0.15),
];

const refinePose = (mesh: PaintedMesh, icon: IconGrid, start: MeshPose): { pose: MeshPose; score: number } => {
  let best = { pose: start, score: scoreIconPose(mesh, start, icon) };
  let size = 1;
  for (let round = 0; round < WEAPON_ICON_REFINE_ROUNDS; round++) {
    for (const step of POSE_STEPS)
      for (const way of [size, -size])
        for (let count = 0; count < MAX_STEPS; count++) {
          const pose = step(best.pose, way);
          const score = scoreIconPose(mesh, pose, icon);
          if (score <= best.score) break;
          best = { pose, score };
        }
    size *= STEP_SHRINK;
  }
  return best;
};
// The pose a mesh is drawn at in an icon, found from the icon alone: at each view given, turned to each of a full
// Roll's angles and at each scale, the mesh is moved to where it covers the coarse icon best, and the few that cover it
// Most are refined against the fine one, the best of them kept
export const findIconPose = (
  mesh: PaintedMesh,
  { coarseIcon, fineIcon }: { coarseIcon: IconGrid; fineIcon: IconGrid },
  { scales, views }: { scales: readonly number[]; views: readonly Quaternion[] },
): { pose: MeshPose; score: number } => {
  const candidates: { pose: MeshPose; share: number }[] = [];
  for (const view of views)
    for (let roll = 0; roll < WEAPON_ICON_ROLL_COUNT; roll++) {
      const turn = new Quaternion()
        .setFromAxisAngle(TOWARD_VIEWER, (roll / WEAPON_ICON_ROLL_COUNT) * FULL_TURN)
        .multiply(view);
      for (const scale of scales) {
        // Wide enough to hold the whole mesh, however far of it the icon leaves out
        const margin = Math.max(0, Math.ceil(((scale - 1) / 2) * coarseIcon.cells) + 1);
        const drawn = projectMesh(mesh, { scale, turn, x: 0, y: 0 }, coarseIcon.cells, margin);
        const { columns, rows, share } = findBestShift(drawn, coarseIcon);
        const pose = { scale, turn, x: (columns + margin) / coarseIcon.cells, y: -(rows + margin) / coarseIcon.cells };
        candidates.push({ pose, share });
      }
    }
  return candidates
    .toSorted((firstCandidate, secondCandidate) => secondCandidate.share - firstCandidate.share)
    .slice(0, WEAPON_ICON_CANDIDATE_COUNT)
    .map(({ pose }) => refinePose(mesh, fineIcon, pose))
    .reduce((best, refined) => (refined.score > best.score ? refined : best));
};
