import type { FittedLoft } from "#src/models/genshinAssets/fit/FittedLoft";
import type { LoftPieceError } from "#src/models/genshinAssets/fit/LoftPieceError";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { checkIsHalvingCloser } from "#src/services/genshinAssets/fit/checkIsHalvingCloser";
import { computeCoverPoints } from "#src/services/genshinAssets/fit/computeCoverPoints";
import { computeFaceNormal } from "#src/services/genshinAssets/fit/computeFaceNormal";
import { computeMeshArea } from "#src/services/genshinAssets/fit/computeMeshArea";
import { createSurfaceCover } from "#src/services/genshinAssets/fit/createSurfaceCover";
import { fitLoftPaint } from "#src/services/genshinAssets/fit/fitLoftPaint";
import { fitLoftPiece } from "#src/services/genshinAssets/fit/fitLoftPiece";
import { halveMesh } from "#src/services/genshinAssets/fit/halveMesh";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { selectMeshFaces } from "#src/services/genshinAssets/fit/selectMeshFaces";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import {
  LOFT_COVER_ROUNDS,
  LOFT_FACE_COVER_SHARE,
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
import { createSeededRandom, LOFT_UP_NORMAL } from "genshin-engine";
import { MathUtils, Quaternion, Vector3 } from "three";

// Where on a face its glow is read, its middle and toward each corner, so a pane's frame does not hide its glass
const GLOW_WEIGHTS: readonly Vector[] = [
  [1 / 3, 1 / 3, 1 / 3],
  [2 / 3, 1 / 6, 1 / 6],
  [1 / 6, 2 / 3, 1 / 6],
  [1 / 6, 1 / 6, 2 / 3],
];

interface FittedPiece extends FittedLoft, LoftPieceError {
  faceIndices: number[];
}
const checkIsShining = (paints: readonly SurfacePaint[]): boolean => paints.some(({ shine }) => shine);
// How far a loft may lie from a surface this large
const getTolerance = (area: number): number => Math.max(LOFT_MIN_TOLERANCE, LOFT_TOLERANCE_SHARE * Math.sqrt(area));
// A mesh, such as a building's or a cliff's, as lofts, a piece at a time: the pieces its triangles join into
// (`splitMeshComponents`), each fitted as one loft, and halved and fitted again where one cannot hold it, as a bent
// Pipe or a wall round an arch. `readFacePaint` gives what is drawn at a point on a face of the mesh, the face by its
// Index, the point by its weights over the face's corners and its height by the face's normal's. Each loft is painted
// From points of its piece (`fitLoftPaint`). Faces that glow or shine are pieces of their own, so a window is not
// Spread over its wall. A piece too small to be seen on its mesh is left out. No vertex of the mesh is kept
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
  const fitPieces = (faceIndices: number[], depth: number, minTolerance = 0): FittedPiece[] => {
    const mesh = selectFaces(faceIndices);
    const area = computeMeshArea(mesh);
    const tolerance = Math.max(minTolerance, getTolerance(area));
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
        minTolerance,
      ),
    );
    return !fitted || checkIsHalvingCloser({ ...fitted, area }, pieces) ? pieces : whole;
  };
  const minArea = Math.min(
    LOFT_MIN_AREA,
    LOFT_MIN_AREA_SHARE * computeMeshArea({ faces: [...faces], vertices: [...vertices] }),
  );
  // A component's pieces, then those of the faces no loft of it shows, each held to the component's own tolerance: a
  // Sheet its one loft serves no better in halves would otherwise keep the holes that loft leaves. A crystal is
  // Brightest along the thin faces between its facets, so every one of its faces is shown
  const fitComponent = (faceIndices: number[], isShining: boolean): FittedPiece[] => {
    const area = computeMeshArea(selectFaces(faceIndices));
    const tolerance = getTolerance(area);
    const pieces = fitPieces(faceIndices, LOFT_MAX_DEPTH);
    for (let round = 0; round < LOFT_COVER_ROUNDS && pieces.length > 0; round++) {
      const checkIsShown = createSurfaceCover(toLoftMesh(pieces.map(({ loft }) => loft)));
      const bare = faceIndices.filter((face) => {
        const [first, second, third] = takeOne(faces, face);
        const corners = [takeOne(vertices, first), takeOne(vertices, second), takeOne(vertices, third)] as const;
        const normal = computeFaceNormal(...corners);
        const points = computeCoverPoints(...corners);
        const shownCount = points.filter((point) => checkIsShown(point, normal, tolerance)).length;
        return shownCount < points.length * LOFT_FACE_COVER_SHARE;
      });
      if (computeMeshArea(selectFaces(bare)) <= (isShining ? 0 : LOFT_MAX_MISS_SHARE * area)) break;
      const bareFaces = bare.map((face) => takeOne(faces, face));
      for (const component of splitMeshComponents(vertices, bareFaces)) {
        const componentFaces = component.map((face) => takeOne(bare, face));
        if (!isShining && computeMeshArea(selectFaces(componentFaces)) < minArea) continue;
        pieces.push(...fitPieces(componentFaces, LOFT_MAX_DEPTH, tolerance));
      }
    }
    return pieces;
  };
  const readFacePaints = (face: number): SurfacePaint[] =>
    GLOW_WEIGHTS.map((weights) => readFacePaint(face, weights, 0));
  const getFaceLight = (face: number): string => {
    const paints = readFacePaints(face);
    const isGlowing = paints.some(({ glow }) => glow.some((channel) => channel > 0));
    return `${isGlowing}/${checkIsShining(paints)}`;
  };
  const components = splitMeshComponents(vertices, faces).flatMap((faceIndices) => [
    ...Map.groupBy(faceIndices, getFaceLight).values(),
  ]);
  return components
    .filter((faceIndices) => computeMeshArea(selectFaces(faceIndices)) >= minArea)
    .flatMap((faceIndices) => fitComponent(faceIndices, checkIsShining(readFacePaints(takeOne(faceIndices)))))
    .map(({ faceIndices, loft }) => {
      const mesh = selectFaces(faceIndices);
      const samples = sampleMeshSurface(mesh.vertices, mesh.faces, LOFT_SAMPLE_COUNT, createSeededRandom(LOFT_SEED));
      const { rings, rotation } = loft;
      const [foot] = takeOne(rings);
      const [head] = takeOne(rings, rings.length - 1);
      const toAxis = new Quaternion(...rotation).invert();
      const paint = fitLoftPaint(
        samples.map(({ face, normal, point, weights }) => ({
          ...readFacePaint(takeOne(faceIndices, face), weights, normal[1]),
          isUp: normal[1] > LOFT_UP_NORMAL,
          share: MathUtils.clamp(
            MathUtils.inverseLerp(foot, head, new Vector3(...point).applyQuaternion(toAxis).y),
            0,
            1,
          ),
        })),
      );
      return { ...paint, ...loft };
    });
};
