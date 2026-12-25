import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { computeMeshAxes } from "#src/services/genshinAssets/fit/computeMeshAxes";
import { computeSurfaceError } from "#src/services/genshinAssets/fit/computeSurfaceError";
import { fitMeshCuts } from "#src/services/genshinAssets/fit/fitMeshCuts";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import {
  STATUE_FIT_SEED,
  WEAPON_FIT_DISTANCE_METRES,
  WEAPON_SCORE_SAMPLE_COUNT,
} from "#src/services/genshinAssets/shared/constants";
import { SHAPE_NORMAL_GATE_DEGREES } from "#src/services/genshinParity/passes/constants";
import { createSeededRandom } from "genshin-engine";

// A mesh as the statue kit's stacks, a piece at a time (`splitMeshComponents`): each piece is cut along each of its
// Principal axes (`fitMeshCuts`), and the cuts whose stacks lie nearest its surface are kept, by `computeSurfaceError`,
// The distance over `WEAPON_FIT_DISTANCE_METRES` and the angle over what the shape pass holds a stand-in to. Every
// Piece samples from the same seed, so a refit changes nothing
export const fitCutMeshPieces = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFaceColour: (face: number, weights: Readonly<Vector>) => Vector,
): StatueStack[] =>
  splitMeshComponents(vertices, faces).flatMap((pieceFaceIndices) => {
    const pieceFaces = pieceFaceIndices.map((face): Vector => faces[face] ?? [0, 0, 0]);
    const random = createSeededRandom(STATUE_FIT_SEED);
    const samples = sampleMeshSurface(vertices, pieceFaces, WEAPON_SCORE_SAMPLE_COUNT, random);
    let best: { score: number; stacks: StatueStack[] } = { score: Infinity, stacks: [] };
    for (const axis of computeMeshAxes(vertices, pieceFaces)) {
      const stacks = fitMeshCuts(vertices, pieceFaces, axis, (face, weights) =>
        readFaceColour(pieceFaceIndices[face] ?? 0, weights),
      );
      if (stacks.length === 0) continue;
      const standIn = toStackMesh(stacks);
      const { angle, distance } = computeSurfaceError(
        samples,
        sampleMeshSurface(standIn.vertices, standIn.faces, WEAPON_SCORE_SAMPLE_COUNT, random),
      );
      const score = distance / WEAPON_FIT_DISTANCE_METRES + angle / SHAPE_NORMAL_GATE_DEGREES;
      if (score < best.score) best = { score, stacks };
    }
    return best.stacks;
  });
