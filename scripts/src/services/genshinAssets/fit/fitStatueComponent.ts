import type { MeshSample } from "#src/models/genshinAssets/fit/MeshSample";
import type { StackFitOptions } from "#src/models/genshinAssets/fit/StackFitOptions";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { computeSurfaceError } from "#src/services/genshinAssets/fit/computeSurfaceError";
import { fitStatueStack } from "#src/services/genshinAssets/fit/fitStatueStack";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { splitBlades } from "#src/services/genshinAssets/fit/splitBlades";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import { STATUE_ANGLE_COUNT, STATUE_BLADE_ANGLE_COUNT } from "#src/services/genshinAssets/shared/constants";
import { SHAPE_NORMAL_GATE_DEGREES } from "#src/services/genshinParity/passes/constants";
import { takeOne } from "@esposter/shared";

const UP: Vector = [0, 1, 0];
// One piece of a mesh as the statue kit's stacks: one upright stack, as a column, a dish or a robe stands, or the
// Piece split into blades, as a leaf, a wing's feathers or an arm lie, at each of the options' blade counts. Each
// Candidate is scored by how near it lies to the piece's own surface (`computeSurfaceError`), its distance over the
// Options' and its angle over what the shape pass holds a stand-in to, so the choice is read from no view and fits the
// Piece, not one camera. The first whose score is within the options' tolerance of the best is kept, the counts
// Rising, so a piece is split no further than earns it. `points` are the piece's surface samples the stacks are fitted
// To, `samples` the ones each candidate is scored against, and `readColour` the piece's colour where each of a stack's
// Vertices stands, read for the stacks kept alone
export const fitStatueComponent = (
  points: readonly Vector[],
  samples: readonly MeshSample[],
  random: () => number,
  readColour: (point: Readonly<Vector>) => number,
  { bladeCounts, distance: scoredDistance, scoreSampleCount, scoreTolerance, sectionHeight }: StackFitOptions,
): { score: number; stacks: StatueStack[] } => {
  const fitUpright = (readVertexColour: (point: Readonly<Vector>) => number): StatueStack[] => [
    fitStatueStack(points, { angleCount: STATUE_ANGLE_COUNT, axis: UP, readColour: readVertexColour, sectionHeight }),
  ];
  // A small piece split too far leaves no blade enough points, which is no candidate
  const bladeSplits = bladeCounts
    .map((count) => splitBlades(points, count, random))
    .filter((blades) => blades.length > 0);
  const bladeFits = bladeSplits.map(
    (blades) =>
      (readVertexColour: (point: Readonly<Vector>) => number): StatueStack[] =>
        blades.map((bladePoints) =>
          fitStatueStack(bladePoints, {
            angleCount: STATUE_BLADE_ANGLE_COUNT,
            readColour: readVertexColour,
            sectionHeight,
          }),
        ),
  );
  const candidates = [fitUpright, ...bladeFits].map((fitStacks) => {
    const { faces, vertices } = toStackMesh(fitStacks(() => 0));
    const { angle, distance } = computeSurfaceError(
      samples,
      sampleMeshSurface(vertices, faces, scoreSampleCount, random),
    );
    return { fit: fitStacks, score: distance / scoredDistance + angle / SHAPE_NORMAL_GATE_DEGREES };
  });
  const bestScore = Math.min(...candidates.map(({ score }) => score));
  const { fit, score } = takeOne(candidates.filter((candidate) => candidate.score <= bestScore * (1 + scoreTolerance)));
  return { score, stacks: fit(readColour) };
};
