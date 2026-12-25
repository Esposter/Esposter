import type { MeshSample } from "#src/models/genshinAssets/fit/MeshSample";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { fitStatueStack } from "#src/services/genshinAssets/fit/fitStatueStack";
import { scoreStandIn } from "#src/services/genshinAssets/fit/scoreStandIn";
import { splitBlades } from "#src/services/genshinAssets/fit/splitBlades";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import {
  STATUE_ANGLE_COUNT,
  STATUE_BLADE_ANGLE_COUNT,
  STATUE_BLADE_COUNTS,
  STATUE_FIT_DISTANCE_METRES,
  STATUE_SCORE_SAMPLE_COUNT,
  STATUE_SECTION_HEIGHT,
} from "#src/services/genshinAssets/shared/constants";

const UP: Vector = [0, 1, 0];
// One piece of a mesh as the statue kit's stacks: one upright stack, as a column, a dish or a robe stands, or the piece
// Split into blades, as a leaf, a wing's feathers or an arm lie, at each count `STATUE_BLADE_COUNTS` holds, whichever
// Lies nearest the piece's own surface by `computeSurfaceError`, its distance over
// `STATUE_FIT_DISTANCE_METRES` and its angle over what
// The shape pass holds a stand-in to, so the choice is read from no view and fits the piece, not one camera. `points`
// Are the piece's surface samples the stacks are fitted to, `samples` the ones each candidate is scored against, and
// `readColour` the piece's colour where each of a stack's vertices stands, read for the stacks kept alone
export const fitStatueComponent = (
  points: readonly Vector[],
  samples: readonly MeshSample[],
  random: () => number,
  readColour: (point: Readonly<Vector>) => number,
): { score: number; stacks: StatueStack[] } => {
  const fitUpright = (readVertexColour: (point: Readonly<Vector>) => number): StatueStack[] => [
    fitStatueStack(points, {
      angleCount: STATUE_ANGLE_COUNT,
      axis: UP,
      readColour: readVertexColour,
      sectionHeight: STATUE_SECTION_HEIGHT,
    }),
  ];
  const bladeFits = STATUE_BLADE_COUNTS.map((count) => {
    const blades = splitBlades(points, count, random);
    return (readVertexColour: (point: Readonly<Vector>) => number): StatueStack[] =>
      blades.map((bladePoints) =>
        fitStatueStack(bladePoints, {
          angleCount: STATUE_BLADE_ANGLE_COUNT,
          readColour: readVertexColour,
          sectionHeight: STATUE_SECTION_HEIGHT,
        }),
      );
  });
  const { fit, score } = [fitUpright, ...bladeFits]
    .map((fitStacks) => ({
      fit: fitStacks,
      score: scoreStandIn(
        samples,
        toStackMesh(fitStacks(() => 0)),
        STATUE_SCORE_SAMPLE_COUNT,
        random,
        STATUE_FIT_DISTANCE_METRES,
      ),
    }))
    .reduce((best, candidate) => (candidate.score < best.score ? candidate : best));
  return { score, stacks: fit(readColour) };
};
