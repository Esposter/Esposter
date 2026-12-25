import type { LoftBasis } from "#src/models/genshinAssets/fit/LoftBasis";
import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft, LoftRing } from "genshin-engine";
import type { Except } from "type-fest";

import { computeConvexHull } from "#src/services/genshinAssets/fit/computeConvexHull";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";
import { simplifyLoftOutline } from "#src/services/genshinAssets/fit/simplifyLoftOutline";
import { simplifyPath } from "#src/services/genshinAssets/fit/simplifyPath";
import {
  LOFT_MAX_CUTS,
  LOFT_MIN_CUT_HEIGHT,
  LOFT_OUTLINE_DECIMALS,
} from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";
import { Matrix4, Quaternion, Vector3 } from "three";

// The first and last cuts are made this share of the span inside the ends, so a face lying across an end is still cut
const END_INSET_SHARE = 1e-4;
// A piece spanning less than this along the axis, in metres, is a sheet
const SHEET_HEIGHT = 1e-4;
// A piece of a mesh as one loft along a frame's axis: its outline the convex hull of the piece seen down the axis, and
// Its rings the rectangles the piece fills where it is cut across, thinned to the ones its profile bends at by the
// Tolerance. A piece with no width seen down the axis has no loft along it
export const fitLoft = (
  { faces, vertices }: SurfaceMesh,
  [across, along, third]: LoftBasis,
  tolerance: number,
): Except<Loft, "color"> | undefined => {
  const corner = new Vector3();
  const locals = vertices.map((vertex): Vector => {
    corner.set(...vertex);
    return [corner.dot(across), corner.dot(along), corner.dot(third)];
  });
  const hull = computeConvexHull(locals.map(([x, , z]) => [x, z]));
  if (hull.length < 3) return undefined;
  const [minX, maxX] = [Math.min(...hull.map(([x]) => x)), Math.max(...hull.map(([x]) => x))];
  const [minZ, maxZ] = [Math.min(...hull.map(([, z]) => z)), Math.max(...hull.map(([, z]) => z))];
  const [width, depth] = [maxX - minX, maxZ - minZ];
  // The hull runs counterclockwise with z up the page, which is clockwise seen from the axis's head, so it is turned
  const outline = simplifyLoftOutline(hull, width * depth)
    .toReversed()
    .map(([x, z]): [number, number] => [
      roundFitted((x - minX) / width, LOFT_OUTLINE_DECIMALS),
      roundFitted((z - minZ) / depth, LOFT_OUTLINE_DECIMALS),
    ]);
  const heights = locals.map(([, height]) => height);
  const foot = Math.min(...heights);
  const span = Math.max(...heights) - foot;
  const rings: LoftRing[] = [];
  if (span < SHEET_HEIGHT) rings.push([foot, minX, minZ, maxX, maxZ]);
  else {
    const cutCount = Math.min(LOFT_MAX_CUTS, Math.ceil(span / LOFT_MIN_CUT_HEIGHT));
    for (let cut = 0; cut <= cutCount; cut++) {
      const share = cut / cutCount;
      const cutHeight = foot + span * Math.min(1 - END_INSET_SHARE, Math.max(END_INSET_SHARE, share));
      const ring: LoftRing = [foot + span * share, Infinity, Infinity, -Infinity, -Infinity];
      for (const corners of faces)
        for (const [index, from] of corners.entries()) {
          const [fromX, fromHeight, fromZ] = takeOne(locals, from);
          const [toX, toHeight, toZ] = takeOne(locals, corners[(index + 1) % 3] ?? from);
          if (fromHeight > cutHeight === toHeight > cutHeight) continue;
          const met = (cutHeight - fromHeight) / (toHeight - fromHeight);
          const [x, z] = [fromX + (toX - fromX) * met, fromZ + (toZ - fromZ) * met];
          ring[1] = Math.min(ring[1], x);
          ring[2] = Math.min(ring[2], z);
          ring[3] = Math.max(ring[3], x);
          ring[4] = Math.max(ring[4], z);
        }
      if (Number.isFinite(ring[1])) rings.push(ring);
    }
  }
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, along, third));
  return {
    outline,
    rings: simplifyPath(rings, tolerance).map(([height, ringMinX, ringMinZ, ringMaxX, ringMaxZ]): LoftRing => [
      roundFitted(height),
      roundFitted(ringMinX),
      roundFitted(ringMinZ),
      roundFitted(ringMaxX),
      roundFitted(ringMaxZ),
    ]),
    rotation: [
      roundRotation(rotation.x),
      roundRotation(rotation.y),
      roundRotation(rotation.z),
      roundRotation(rotation.w),
    ],
  };
};
