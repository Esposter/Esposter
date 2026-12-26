import type { MeshStacksFit } from "#src/models/genshinAssets/fit/MeshStacksFit";

import { createNearestColourReader } from "#src/services/genshinAssets/fit/createNearestColourReader";
import { fitEachPiece } from "#src/services/genshinAssets/fit/fitEachPiece";
import { fitStatueComponent } from "#src/services/genshinAssets/fit/fitStatueComponent";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import {
  STATUE_COLOUR_NEAREST_COUNT,
  STATUE_FIT_SAMPLE_COUNT,
  STATUE_SCORE_SAMPLE_COUNT,
} from "#src/services/genshinAssets/shared/constants";

// A mesh as the statue kit's stacks, a piece at a time (`fitEachPiece`), each fitted as one upright stack or as blades
// By `fitStatueComponent`. A stack's vertices take the mean colour of the piece's points nearest them
export const fitMeshPieces: MeshStacksFit = (vertices, faces, readFaceColour) =>
  fitEachPiece(vertices, faces, readFaceColour, (pieceFaces, readPieceColour, random) => {
    const pointSamples = sampleMeshSurface(vertices, pieceFaces, STATUE_FIT_SAMPLE_COUNT, random);
    const points = pointSamples.map(({ point }) => point);
    const colours = pointSamples.map(({ face, weights }) => readPieceColour(face, weights));
    const samples = sampleMeshSurface(vertices, pieceFaces, STATUE_SCORE_SAMPLE_COUNT, random);
    return fitStatueComponent(
      points,
      samples,
      random,
      createNearestColourReader(points, colours, STATUE_COLOUR_NEAREST_COUNT),
    ).stacks;
  });
