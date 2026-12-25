import type { Vector } from "#src/models/shared/Vector";

// The direction a triangle faces, from its corners in order, of a length twice its area
export const computeFaceNormal = (
  [ax, ay, az]: Readonly<Vector>,
  [bx, by, bz]: Readonly<Vector>,
  [cx, cy, cz]: Readonly<Vector>,
): Vector => {
  const [ux, uy, uz] = [bx - ax, by - ay, bz - az];
  const [vx, vy, vz] = [cx - ax, cy - ay, cz - az];
  return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
};
