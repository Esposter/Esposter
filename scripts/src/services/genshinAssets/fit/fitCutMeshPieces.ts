import type { MeshStacksFit } from "#src/models/genshinAssets/fit/MeshStacksFit";
import type { StatueStack } from "genshin-engine";

import { computeMeshAxes } from "#src/services/genshinAssets/fit/computeMeshAxes";
import { fitEachPiece } from "#src/services/genshinAssets/fit/fitEachPiece";
import { fitMeshCuts } from "#src/services/genshinAssets/fit/fitMeshCuts";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { scoreStandIn } from "#src/services/genshinAssets/fit/scoreStandIn";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import { WEAPON_FIT_DISTANCE_METRES, WEAPON_SCORE_SAMPLE_COUNT } from "#src/services/genshinAssets/shared/constants";

// A mesh as the statue kit's stacks, a piece at a time (`fitEachPiece`): each piece is cut along each of its
// Principal axes (`fitMeshCuts`), and the cuts whose stacks lie nearest its surface are kept, by `computeSurfaceError`,
// The distance over `WEAPON_FIT_DISTANCE_METRES` and the angle over what the shape pass holds a stand-in to
export const fitCutMeshPieces: MeshStacksFit = (vertices, faces, readFaceColour) =>
  fitEachPiece(vertices, faces, readFaceColour, (pieceFaces, readPieceColour, random) => {
    const samples = sampleMeshSurface(vertices, pieceFaces, WEAPON_SCORE_SAMPLE_COUNT, random);
    let best: { score: number; stacks: StatueStack[] } = { score: Infinity, stacks: [] };
    for (const axis of computeMeshAxes(vertices, pieceFaces)) {
      const stacks = fitMeshCuts(vertices, pieceFaces, axis, readPieceColour);
      if (stacks.length === 0) continue;
      const score = scoreStandIn(
        samples,
        toStackMesh(stacks),
        WEAPON_SCORE_SAMPLE_COUNT,
        random,
        WEAPON_FIT_DISTANCE_METRES,
      );
      if (score < best.score) best = { score, stacks };
    }
    return best.stacks;
  });
