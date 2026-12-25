import type { MeshPose } from "#src/models/genshinAssets/fit/MeshPose";
import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";

import { Matrix4 } from "three";

const rotation = new Matrix4();
// The face of a posed mesh nearest the viewer at each cell of a picture `cells` wide, its rows from the top, or -1
// Where none stands. `margin` cells more are drawn past each of the picture's sides
export const projectMesh = (
  { faces, vertices }: PaintedMesh,
  { scale, turn, x: offsetX, y: offsetY }: MeshPose,
  cells: number,
  margin = 0,
): Int32Array => {
  const [rightX, upX, nearX, , rightY, upY, nearY, , rightZ, upZ, nearZ] =
    rotation.makeRotationFromQuaternion(turn).elements;
  const width = cells + margin * 2;
  // Each vertex's column, row and nearness
  const projected = new Float32Array(vertices.length);
  for (let index = 0; index < vertices.length; index += 3) {
    const x = vertices[index] ?? 0;
    const y = vertices[index + 1] ?? 0;
    const z = vertices[index + 2] ?? 0;
    projected[index] = (0.5 + offsetX + (rightX * x + rightY * y + rightZ * z) * scale) * cells + margin;
    projected[index + 1] = (0.5 - offsetY - (upX * x + upY * y + upZ * z) * scale) * cells + margin;
    projected[index + 2] = nearX * x + nearY * y + nearZ * z;
  }
  const nearestFaces = new Int32Array(width * width).fill(-1);
  const depths = new Float32Array(width * width).fill(-Infinity);
  for (let corner = 0; corner < faces.length; corner += 3) {
    const first = (faces[corner] ?? 0) * 3;
    const second = (faces[corner + 1] ?? 0) * 3;
    const third = (faces[corner + 2] ?? 0) * 3;
    const firstX = projected[first] ?? 0;
    const firstY = projected[first + 1] ?? 0;
    const secondX = projected[second] ?? 0;
    const secondY = projected[second + 1] ?? 0;
    const thirdX = projected[third] ?? 0;
    const thirdY = projected[third + 1] ?? 0;
    // The cells whose middles the face's bounds hold
    const firstColumn = Math.max(0, Math.ceil(Math.min(firstX, secondX, thirdX) - 0.5));
    const lastColumn = Math.min(width - 1, Math.floor(Math.max(firstX, secondX, thirdX) - 0.5));
    const firstRow = Math.max(0, Math.ceil(Math.min(firstY, secondY, thirdY) - 0.5));
    const lastRow = Math.min(width - 1, Math.floor(Math.max(firstY, secondY, thirdY) - 0.5));
    const area = (secondX - firstX) * (thirdY - firstY) - (thirdX - firstX) * (secondY - firstY);
    if (area === 0) continue;
    for (let row = firstRow; row <= lastRow; row++)
      for (let column = firstColumn; column <= lastColumn; column++) {
        const [x, y] = [column + 0.5, row + 0.5];
        const firstWeight = ((secondX - x) * (thirdY - y) - (thirdX - x) * (secondY - y)) / area;
        const secondWeight = ((thirdX - x) * (firstY - y) - (firstX - x) * (thirdY - y)) / area;
        const thirdWeight = 1 - firstWeight - secondWeight;
        if (firstWeight < 0 || secondWeight < 0 || thirdWeight < 0) continue;
        const depth =
          firstWeight * (projected[first + 2] ?? 0) +
          secondWeight * (projected[second + 2] ?? 0) +
          thirdWeight * (projected[third + 2] ?? 0);
        const cell = row * width + column;
        if (depth <= (depths[cell] ?? 0)) continue;
        depths[cell] = depth;
        nearestFaces[cell] = corner / 3;
      }
  }
  return nearestFaces;
};
