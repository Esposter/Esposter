import type { Vector3 } from "three";

import { computeCornerCross } from "#src/services/genshinAssets/shared/computeCornerCross";
import { walkTriangleCells } from "#src/services/genshinAssets/shared/walkTriangleCells";

interface View {
  // The way the view looks, from its place, which nothing nearer than `near` along it is seen from
  direction: Vector3;
  near: number;
  place: Vector3;
  // The view's axes across, each as long as brings a point at the view's edge a metre before the place to one
  side: Vector3;
  size: number;
  up: Vector3;
}
// A corner in the view's axes: how far across it and up it, and how far off along the way it looks
type ViewCorner = readonly [across: number, up: number, depth: number];

const AXIS_COUNT = 3;
// The part of a face past the view's near plane, corner by corner round it
const clipNear = (corners: readonly ViewCorner[], near: number): ViewCorner[] =>
  corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length] ?? corner;
    const kept = corner[2] >= near ? [corner] : [];
    if (corner[2] >= near === next[2] >= near) return kept;
    const share = (near - corner[2]) / (next[2] - corner[2]);
    return [...kept, [corner[0] + (next[0] - corner[0]) * share, corner[1] + (next[1] - corner[1]) * share, near]];
  });
// How far off the nearest face stands through the middle of each texel of a square view, along the way it looks, row by
// Row from its bottom left, and infinitely far where none does. A face is seen from its front alone, which its corners
// Run counter-clockwise round, so a view from inside a solid sees out of it
export const rasterizeNearestDepths = (
  meshes: readonly { indices: ArrayLike<number>; places: Float32Array }[],
  { direction, near, place, side, size, up }: View,
): Float64Array => {
  // One over the depth runs straight across a face as the view sees it, where the depth does not
  const inverseDepths = new Float64Array(size ** 2);
  const toTexel = ([x, y, depth]: ViewCorner): [number, number] => [
    ((x / depth + 1) / 2) * size,
    ((y / depth + 1) / 2) * size,
  ];
  const drawFace = (a: ViewCorner, b: ViewCorner, c: ViewCorner) => {
    const texels = [toTexel(a), toTexel(b), toTexel(c)] as const;
    if (computeCornerCross(...texels) <= 0) return;
    walkTriangleCells(texels, { height: size, width: size }, (texel, aWeight, bWeight, cWeight) => {
      const inverseDepth = aWeight / a[2] + bWeight / b[2] + cWeight / c[2];
      if (inverseDepth > (inverseDepths[texel] ?? 0)) inverseDepths[texel] = inverseDepth;
    });
  };
  for (const { indices, places } of meshes) {
    const corners = Array.from({ length: places.length / AXIS_COUNT }, (_corner, index): ViewCorner => {
      const x = (places[index * AXIS_COUNT] ?? 0) - place.x;
      const y = (places[index * AXIS_COUNT + 1] ?? 0) - place.y;
      const z = (places[index * AXIS_COUNT + 2] ?? 0) - place.z;
      return [
        x * side.x + y * side.y + z * side.z,
        x * up.x + y * up.y + z * up.z,
        x * direction.x + y * direction.y + z * direction.z,
      ];
    });
    for (let index = 0; index < indices.length; index += AXIS_COUNT) {
      const a = corners[indices[index] ?? 0];
      const b = corners[indices[index + 1] ?? 0];
      const c = corners[indices[index + 2] ?? 0];
      if (!a || !b || !c) continue;
      if (a[2] >= near && b[2] >= near && c[2] >= near) {
        drawFace(a, b, c);
        continue;
      }
      const [first, ...rest] = clipNear([a, b, c], near);
      for (const [corner, next] of rest.entries()) {
        const last = rest[corner + 1];
        if (first && last) drawFace(first, next, last);
      }
    }
  }
  return inverseDepths.map((inverseDepth) => 1 / inverseDepth);
};
