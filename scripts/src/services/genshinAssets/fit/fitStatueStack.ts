import type { Vector } from "#src/models/shared/Vector";
import type { StatueSection, StatueStack } from "genshin-engine";
import type { Except } from "type-fest";

import { computePrincipalAxes } from "#src/services/genshinAssets/fit/computePrincipalAxes";
import { FULL_TURN } from "#src/services/genshinAssets/fit/constants";
import { fillGapSectors } from "#src/services/genshinAssets/fit/fillGapSectors";
import { toRadialSector } from "#src/services/genshinAssets/fit/toRadialSector";
import { Matrix4, Quaternion, Vector3 } from "three";

// How near to the axis a principal axis may point and still be read as across it
const CROSSING_COSINE = 0.9;
// Points read as one of a statue kit's stacks: along the axis given, or else along their own greatest spread, cut into
// Sections of about `sectionHeight`, each section's ring centred on its points' centroid and its radius at each of
// `angleCount` angles the farthest of its points in that sector, the first angle along the points' next greatest spread
// Across the axis, and its colour at each angle what `readColour` reads where that angle's vertex stands, in the frame
// The points are in. The stack's foot and turn place it in that frame. A section no point reaches keeps the one below
// It. Returns the stack in the kit's terms, unrounded
export const fitStatueStack = (
  points: readonly Vector[],
  {
    angleCount,
    axis,
    readColour,
    sectionHeight,
  }: {
    angleCount: number;
    axis?: Readonly<Vector>;
    readColour: (point: Readonly<Vector>) => number;
    sectionHeight: number;
  },
): StatueStack => {
  const { axes, centroid } = computePrincipalAxes(points);
  const along = axis ? new Vector3(...axis).normalize() : (axes[0] ?? new Vector3(0, 1, 0));
  // The greatest spread not along the axis, made square to it and turned so its greatest component is positive, since
  // An eigenvector's sign is arbitrary and the same points should always give the same turn
  const crossing = axes.find((candidate) => Math.abs(candidate.dot(along)) < CROSSING_COSINE) ?? new Vector3(1, 0, 0);
  const across = crossing.clone().addScaledVector(along, -crossing.dot(along)).normalize();
  const greatest = across.toArray().reduce((first, second) => (Math.abs(second) > Math.abs(first) ? second : first));
  if (greatest < 0) across.negate();
  const third = across.clone().cross(along);
  const offset = new Vector3();
  const locals = points.map((point): Vector => {
    offset.set(...point).sub(centroid);
    return [offset.dot(along), offset.dot(across), offset.dot(third)];
  });
  const lengths = locals.map(([length]) => length);
  const foot = Math.min(...lengths);
  const span = Math.max(...lengths) - foot;
  const sectionCount = Math.max(1, Math.round(span / sectionHeight));
  // A flat piece read upright spans nothing along the axis, so its one section is kept a hair tall to bin its points
  const height = Math.max(span / sectionCount, Number.EPSILON);
  const sectionPoints = Array.from({ length: sectionCount }, (): Vector[] => []);
  for (const local of locals)
    sectionPoints[Math.min(sectionCount - 1, Math.floor((local[0] - foot) / height))]?.push(local);
  const shapes: Except<StatueSection, "colors">[] = [];
  for (const members of sectionPoints) {
    const below = shapes.at(-1);
    if (members.length === 0) {
      shapes.push({
        centre: below?.centre ?? [0, 0],
        height,
        radii: below?.radii ?? Array.from({ length: angleCount }, () => 0),
      });
      continue;
    }
    const centre: [number, number] = [
      members.reduce((sum, [, x]) => sum + x, 0) / members.length,
      members.reduce((sum, point) => sum + point[2], 0) / members.length,
    ];
    const radii = Array.from({ length: angleCount }, () => 0);
    for (const [, x, z] of members) {
      const sector = toRadialSector(x, z, centre, angleCount);
      radii[sector] = Math.max(radii[sector] ?? 0, Math.hypot(x - centre[0], z - centre[1]));
    }
    shapes.push({ centre, height, radii: fillGapSectors(radii) });
  }
  // Each ring stands at its section's middle, as the kit lofts it, and each of its vertices at its angle about its
  // Centre
  const vertex = new Vector3();
  const sections = shapes.map(({ centre: [centreX = 0, centreZ = 0], radii }, index) => ({
    centre: [centreX, centreZ],
    colors: radii.map((radius, sector) => {
      const turn = (sector / angleCount) * FULL_TURN;
      return readColour(
        vertex
          .copy(centroid)
          .addScaledVector(along, foot + (index + 0.5) * height)
          .addScaledVector(across, centreX + radius * Math.cos(turn))
          .addScaledVector(third, centreZ + radius * Math.sin(turn))
          .toArray(),
      );
    }),
    height,
    radii,
  }));
  const position = centroid.clone().addScaledVector(along, foot);
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, along, third));
  return { position: position.toArray(), rotation: rotation.toArray(), sections };
};
