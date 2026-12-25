import type { FittedLoft } from "#src/models/genshinAssets/fit/FittedLoft";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { computeMeshArea } from "#src/services/genshinAssets/fit/computeMeshArea";
import { fitLoftPiece } from "#src/services/genshinAssets/fit/fitLoftPiece";
import { halveMesh } from "#src/services/genshinAssets/fit/halveMesh";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { selectMeshFaces } from "#src/services/genshinAssets/fit/selectMeshFaces";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import {
  LOFT_HALVING_GAIN,
  LOFT_MAX_DEPTH,
  LOFT_MAX_MISS_SHARE,
  LOFT_MIN_AREA,
  LOFT_MIN_AREA_SHARE,
  LOFT_MIN_TOLERANCE,
  LOFT_SAMPLE_COUNT,
  LOFT_SEED,
  LOFT_TOLERANCE_SHARE,
} from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";
import { createSeededRandom } from "genshin-engine";
import { Color } from "three";

interface FittedPiece extends FittedLoft {
  area: number;
  faceIndices: number[];
}
// A mesh, such as a building's or a cliff's, as lofts, a piece at a time: the pieces its triangles join into
// (`splitMeshComponents`), each fitted as one loft, and halved and fitted again where one cannot hold it, as a bent
// Pipe or a wall round an arch. `readFaceColour` gives the colour, in linear light, at a point on a face of the mesh,
// The face by its index and the point by its weights over the face's corners, and each loft is drawn in the mean of its
// Piece's. A piece too small to be seen on its mesh is left out. No vertex of the mesh is kept
export const fitMeshLofts = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFaceColour: (face: number, weights: Readonly<Vector>) => Vector,
): Loft[] => {
  const selectFaces = (faceIndices: readonly number[]) =>
    selectMeshFaces(
      vertices,
      faceIndices.map((face) => takeOne(faces, face)),
    );
  const fitPieces = (faceIndices: number[], depth: number): FittedPiece[] => {
    const mesh = selectFaces(faceIndices);
    const area = computeMeshArea(mesh);
    const tolerance = Math.max(LOFT_MIN_TOLERANCE, LOFT_TOLERANCE_SHARE * Math.sqrt(area));
    const fitted = fitLoftPiece(mesh, tolerance);
    const whole = fitted ? [{ ...fitted, area, faceIndices }] : [];
    if (depth === 0 || (fitted && fitted.missShare <= LOFT_MAX_MISS_SHARE && fitted.distance <= tolerance / 2))
      return whole;
    const halves = halveMesh(mesh);
    if (halves.some(({ length }) => length === 0)) return whole;
    const pieces = halves.flatMap((half) =>
      fitPieces(
        half.map((face) => takeOne(faceIndices, face)),
        depth - 1,
      ),
    );
    const halvesDistance = pieces.reduce((sum, piece) => sum + piece.distance * piece.area, 0) / area;
    return !fitted || halvesDistance < fitted.distance * LOFT_HALVING_GAIN ? pieces : whole;
  };
  const components = splitMeshComponents(vertices, faces);
  const minArea = Math.min(
    LOFT_MIN_AREA,
    LOFT_MIN_AREA_SHARE * computeMeshArea({ faces: [...faces], vertices: [...vertices] }),
  );
  const color = new Color();
  return components
    .filter((faceIndices) => computeMeshArea(selectFaces(faceIndices)) >= minArea)
    .flatMap((faceIndices) => fitPieces(faceIndices, LOFT_MAX_DEPTH))
    .map(({ faceIndices, loft }) => {
      const mesh = selectFaces(faceIndices);
      const samples = sampleMeshSurface(mesh.vertices, mesh.faces, LOFT_SAMPLE_COUNT, createSeededRandom(LOFT_SEED));
      const [red, green, blue] = samples.reduce(
        (sum: Vector, { face, weights }): Vector => {
          const colour = readFaceColour(takeOne(faceIndices, face), weights);
          return [sum[0] + colour[0], sum[1] + colour[1], sum[2] + colour[2]];
        },
        [0, 0, 0],
      );
      return {
        color: color.setRGB(red / samples.length, green / samples.length, blue / samples.length).getHex(),
        ...loft,
      };
    });
};
