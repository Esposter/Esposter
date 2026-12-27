import type { FarMatch } from "#src/models/genshinAssets/farModels/FarMatch";
import type { FarPaintSource } from "#src/models/genshinAssets/farModels/FarPaintSource";
import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { Vector } from "#src/models/shared/Vector";

import { computeFaceNormal } from "#src/services/genshinAssets/fit/computeFaceNormal";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { takeOne } from "@esposter/shared";
import { Matrix3, Matrix4, Quaternion, Vector3 } from "three";

const CENTRE: Vector = [1 / 3, 1 / 3, 1 / 3];
// The digits two faces' corners must share to be one point: a centimetre, as a pane's corner lies on its frame's
const POSITION_DIGITS = 2;

interface PaintedPoint {
  colours: Vector[];
  normal: Vector;
  position: Vector;
  tile?: string | undefined;
}
// A part's points that its far models share, by the tile of paint each shows. A point's colour is the mean its faces
// Are painted at their middles, as a far vertex holds its surface's colour and not one texel's. A point where two tiles
// Meet, or snow lies, shows neither alone and is left out
export const matchFarPaint = (
  { faces, readFacePaint, vertices }: Pick<MeshPaint, "faces" | "readFacePaint" | "vertices">,
  places: FarPaintSource["places"],
  findFarColour: (point: Readonly<Vector>, normal: Readonly<Vector>) => undefined | Vector,
): Record<string, FarMatch[]> => {
  const placePointMap = new Map<string, PaintedPoint>();
  for (const [index, face] of faces.entries()) {
    const [first, second, third] = face.map((vertex) => takeOne(vertices, vertex));
    if (!first || !second || !third) continue;
    const normal = computeFaceNormal(first, second, third);
    const length = Math.hypot(...normal);
    if (length === 0) continue;
    const { colour, tile } = readFacePaint(index, CENTRE, normal[1] / length);
    for (const position of [first, second, third]) {
      const key = position.map((value) => value.toFixed(POSITION_DIGITS)).join(",");
      const point = placePointMap.get(key);
      if (point) {
        point.colours.push(colour);
        if (point.tile !== tile) point.tile = undefined;
      } else placePointMap.set(key, { colours: [colour], normal, position, tile });
    }
  }
  const matches: Record<string, FarMatch[]> = {};
  const paintedPoints = [...placePointMap.values()];
  const worldPoint = new Vector3();
  const worldNormal = new Vector3();
  for (const { position, rotation, scale } of places) {
    const matrix = new Matrix4().compose(new Vector3(...position), new Quaternion(...rotation), new Vector3(...scale));
    // A surface scaled unevenly turns away from its scaled normal, so a normal takes the inverse transpose
    const normalMatrix = new Matrix3().getNormalMatrix(matrix);
    for (const { colours, normal, position: point, tile } of paintedPoints) {
      if (!tile) continue;
      const farColour = findFarColour(
        worldPoint
          .set(...point)
          .applyMatrix4(matrix)
          .toArray(),
        worldNormal
          .set(...normal)
          .applyNormalMatrix(normalMatrix)
          .toArray(),
      );
      if (farColour) (matches[tile] ??= []).push({ colour: computeMeanVector(colours), farColour });
    }
  }
  return matches;
};
