import type { FittedLoft } from "#src/models/genshinAssets/fit/FittedLoft";
import type { LoftPieceError } from "#src/models/genshinAssets/fit/LoftPieceError";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { checkIsHalvingCloser } from "#src/services/genshinAssets/fit/checkIsHalvingCloser";
import { computeMeshArea } from "#src/services/genshinAssets/fit/computeMeshArea";
import { fitLoftPiece } from "#src/services/genshinAssets/fit/fitLoftPiece";
import { halveMesh } from "#src/services/genshinAssets/fit/halveMesh";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { selectMeshFaces } from "#src/services/genshinAssets/fit/selectMeshFaces";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import {
  LOFT_MAX_DEPTH,
  LOFT_MAX_MISS_SHARE,
  LOFT_MIN_AREA,
  LOFT_MIN_AREA_SHARE,
  LOFT_MIN_TOLERANCE,
  LOFT_SAMPLE_COUNT,
  LOFT_SEED,
  LOFT_TOLERANCE_SHARE,
} from "#src/services/genshinAssets/shared/constants";
import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { createSeededRandom, LOFT_UP_NORMAL } from "genshin-engine";
import { Color } from "three";

// Where on a face its glow is read, its middle and toward each corner, so a pane's frame does not hide its glass
const GLOW_WEIGHTS: readonly Vector[] = [
  [1 / 3, 1 / 3, 1 / 3],
  [2 / 3, 1 / 6, 1 / 6],
  [1 / 6, 2 / 3, 1 / 6],
  [1 / 6, 1 / 6, 2 / 3],
];
const meanVector = (vectors: readonly Vector[]): Vector =>
  mapVector((channel) => computeMean(vectors.map((vector) => vector[channel])));

interface FittedPiece extends FittedLoft, LoftPieceError {
  faceIndices: number[];
}
// A mesh, such as a building's or a cliff's, as lofts, a piece at a time: the pieces its triangles join into
// (`splitMeshComponents`), each fitted as one loft, and halved and fitted again where one cannot hold it, as a bent
// Pipe or a wall round an arch. `readFacePaint` gives what is drawn at a point on a face of the mesh, the face by its
// Index, the point by its weights over the face's corners and its height by the face's normal's. Each loft is drawn in
// The mean colour of its piece, the faces that look up in the mean of their own, where snow lies, and gives off its
// Piece's mean light. Faces that glow are pieces of their own, so a window is not spread over its wall. A piece too
// Small to be seen on its mesh is left out. No vertex of the mesh is kept
export const fitMeshLofts = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFacePaint: (face: number, weights: Readonly<Vector>, up: number) => SurfacePaint,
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
    return !fitted || checkIsHalvingCloser({ ...fitted, area }, pieces) ? pieces : whole;
  };
  const components = splitMeshComponents(vertices, faces).flatMap((faceIndices) => [
    ...Map.groupBy(faceIndices, (face) =>
      GLOW_WEIGHTS.some((weights) => readFacePaint(face, weights, 0).glow.some((channel) => channel > 0)),
    ).values(),
  ]);
  const minArea = Math.min(
    LOFT_MIN_AREA,
    LOFT_MIN_AREA_SHARE * computeMeshArea({ faces: [...faces], vertices: [...vertices] }),
  );
  const color = new Color();
  const toHex = (paints: readonly SurfacePaint[]): number =>
    color.setRGB(...meanVector(paints.map(({ colour }) => colour))).getHex();
  return components
    .filter((faceIndices) => computeMeshArea(selectFaces(faceIndices)) >= minArea)
    .flatMap((faceIndices) => fitPieces(faceIndices, LOFT_MAX_DEPTH))
    .map(({ faceIndices, loft }) => {
      const mesh = selectFaces(faceIndices);
      const samples = sampleMeshSurface(mesh.vertices, mesh.faces, LOFT_SAMPLE_COUNT, createSeededRandom(LOFT_SEED));
      const paints = samples.map(({ face, normal, weights }) => ({
        ...readFacePaint(takeOne(faceIndices, face), weights, normal[1]),
        isUp: normal[1] > LOFT_UP_NORMAL,
      }));
      const sides = paints.filter(({ isUp }) => !isUp);
      const ups = paints.filter(({ isUp }) => isUp);
      const sideColor = toHex(sides.length > 0 ? sides : ups);
      const upColor = toHex(ups.length > 0 ? ups : sides);
      const meanGlow = meanVector(paints.map((paint) => paint.glow));
      const glow = mapVector((channel) => roundFitted(meanGlow[channel]));
      return {
        color: sideColor,
        ...(upColor !== sideColor && { upColor }),
        ...(glow.some((channel) => channel > 0) && { glow }),
        ...loft,
      };
    });
};
