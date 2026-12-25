import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";
import type { MeshPose } from "#src/models/genshinAssets/fit/MeshPose";
import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";

import { TOWARD_VIEWER } from "#src/services/genshinAssets/fit/constants";
import { findBestShift } from "#src/services/genshinAssets/fit/findBestShift";
import { projectMesh } from "#src/services/genshinAssets/fit/projectMesh";
import { scoreIconPose } from "#src/services/genshinAssets/fit/scoreIconPose";
import { WEAPON_ICON_CANDIDATE_COUNT, WEAPON_ICON_REFINE_ROUNDS } from "#src/services/genshinAssets/weapons/constants";
import { Quaternion, Vector3 } from "three";

// What each round of the refining shrinks its steps by
const STEP_SHRINK = 0.65;
// The most steps one way a round takes along one part of the pose
const MAX_STEPS = 4;
// A pose turned about the icon's middle, as every step but a move is. A mesh the icon crops has its own middle far out
// Of the picture, so a step about that one would throw what the icon shows of it aside
const turnPose =
  (axis: Vector3, angle: number) =>
  (pose: MeshPose, size: number): MeshPose => {
    const step = new Quaternion().setFromAxisAngle(axis, angle * size);
    const { x, y } = new Vector3(pose.x, pose.y, 0).applyQuaternion(step);
    return { ...pose, turn: step.multiply(pose.turn), x, y };
  };
const scalePose = (pose: MeshPose, size: number): MeshPose => {
  const factor = 1 + 0.06 * size;
  return { ...pose, scale: pose.scale * factor, x: pose.x * factor, y: pose.y * factor };
};
// Each part of a pose with the step its refining starts at, a share of the icon's width or an angle in radians
const POSE_STEPS: readonly ((pose: MeshPose, size: number) => MeshPose)[] = [
  (pose, size) => ({ ...pose, x: pose.x + 0.03 * size }),
  (pose, size) => ({ ...pose, y: pose.y + 0.03 * size }),
  scalePose,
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
// The pose a mesh is drawn at in an icon, found from the icon alone: at each turn given and at each scale, the mesh is
// Moved to where it covers the coarse icon best, and the few that cover it most are refined against the fine one, the
// Best of them kept. The turns come in groups, each keeping as many as another, so a stand that covers an icon well the
// Wrong way up never crowds out the right one, which only the fine icon's colours tell apart
export const findIconPose = (
  mesh: PaintedMesh,
  { coarseIcon, fineIcon }: { coarseIcon: IconGrid; fineIcon: IconGrid },
  { scales, turnGroups }: { scales: readonly number[]; turnGroups: readonly (readonly Quaternion[])[] },
): { pose: MeshPose; score: number } =>
  turnGroups
    .flatMap((turns) => {
      const candidates = turns.flatMap((turn) =>
        scales.map((scale) => {
          // Wide enough to hold the whole mesh, however far of it the icon leaves out
          const margin = Math.max(0, Math.ceil(((scale - 1) / 2) * coarseIcon.cells) + 1);
          const drawn = projectMesh(mesh, { scale, turn, x: 0, y: 0 }, coarseIcon.cells, margin);
          const { columns, rows, share } = findBestShift(drawn, coarseIcon);
          const pose: MeshPose = {
            scale,
            turn,
            x: (columns + margin) / coarseIcon.cells,
            y: -(rows + margin) / coarseIcon.cells,
          };
          return { pose, share };
        }),
      );
      return candidates
        .toSorted((firstCandidate, secondCandidate) => secondCandidate.share - firstCandidate.share)
        .slice(0, WEAPON_ICON_CANDIDATE_COUNT / turnGroups.length);
    })
    .map(({ pose }) => refinePose(mesh, fineIcon, pose))
    .reduce((best, refined) => (refined.score > best.score ? refined : best));
