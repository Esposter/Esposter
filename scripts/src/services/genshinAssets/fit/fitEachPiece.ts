import type { FaceColourReader } from "#src/models/genshinAssets/fit/FaceColourReader";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import { STATUE_FIT_SEED } from "#src/services/genshinAssets/shared/constants";
import { createSeededRandom } from "genshin-engine";

// A mesh as stacks, a piece at a time: the pieces its triangles join into (`splitMeshComponents`), each handed to
// `fitPiece` as its own faces, the colour reader over them, and a random of the same seed, so a refit changes nothing
export const fitEachPiece = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFaceColour: FaceColourReader,
  fitPiece: (pieceFaces: Vector[], readPieceColour: FaceColourReader, random: () => number) => StatueStack[],
): StatueStack[] =>
  splitMeshComponents(vertices, faces).flatMap((pieceFaceIndices) =>
    fitPiece(
      pieceFaceIndices.map((face): Vector => faces[face] ?? [0, 0, 0]),
      (face, weights) => readFaceColour(pieceFaceIndices[face] ?? 0, weights),
      createSeededRandom(STATUE_FIT_SEED),
    ),
  );
