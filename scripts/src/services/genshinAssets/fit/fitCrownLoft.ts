import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { Loft, LoftRing } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { simplifyPath } from "#src/services/genshinAssets/fit/simplifyPath";
import {
  CROWN_EDGE_SHARE,
  CROWN_SAMPLE_COUNT,
  CROWN_SLICE_COUNT,
  CROWN_TIER_HEAD_SHARE,
  CROWN_TOLERANCE_SHARE,
  LOFT_MAX_CORNERS,
  LOFT_OUTLINE_DECIMALS,
  LOFT_SEED,
} from "#src/services/genshinAssets/shared/constants";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { getQuantile } from "#src/services/shared/getQuantile";
import { takeOne } from "@esposter/shared";
import { createSeededRandom } from "genshin-engine";
import { Color } from "three";

// A round outline in the unit square, running as a loft's does, clockwise with z up the page
const CROWN_OUTLINE = Array.from({ length: LOFT_MAX_CORNERS }, (_corner, index): [number, number] => {
  const angle = (-2 * Math.PI * index) / LOFT_MAX_CORNERS;
  return [
    roundFitted((1 + Math.cos(angle)) / 2, LOFT_OUTLINE_DECIMALS),
    roundFitted((1 + Math.sin(angle)) / 2, LOFT_OUTLINE_DECIMALS),
  ];
});
const getSorted = (values: readonly number[]): number[] =>
  values.toSorted((firstValue, secondValue) => firstValue - secondValue);
// A ring drawn in to a share of its width over its own middle, at another height
const toNarrowed = ([, minX, minZ, maxX, maxZ]: LoftRing, height: number, share: number): LoftRing => {
  const [x, z] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
  return [height, x + (minX - x) * share, z + (minZ - z) * share, x + (maxX - x) * share, z + (maxZ - z) * share];
};
// A tree's leaf cards as one upright loft, since a card cut by its texture is no surface a loft can lie on. The crown
// Is read off points of the cards their texture leaves, a slice of its height at a time: each slice is the rectangle
// Most of its leaves lie in. A conifer's slices are its tiers, each drawn in toward its head under the next one's
// Skirt, and any other crown runs smoothly through them. It is drawn in the mean colour of its outer leaves, which are
// The ones seen, each lit and snowed on by the way the mesh turns it rather than by the way its card stands
export const fitCrownLoft = (
  { faces, readFacePaint, readUp, vertices }: MeshPaint,
  { isConifer }: { isConifer: boolean },
): Loft | undefined => {
  const samples = sampleMeshSurface(vertices, faces, CROWN_SAMPLE_COUNT, createSeededRandom(LOFT_SEED)).flatMap(
    ({ face, point, weights }) => {
      const { colour, isCutOut } = readFacePaint(face, weights, readUp(face, weights));
      return isCutOut ? [] : [{ colour, point, reach: Math.hypot(point[0], point[2]) }];
    },
  );
  if (samples.length === 0) return undefined;
  const heights = getSorted(samples.map(({ point }) => point[1]));
  const foot = takeOne(heights, 0);
  const head = takeOne(heights, heights.length - 1);
  const sliceHeight = (head - foot) / CROWN_SLICE_COUNT;
  const slices = [
    ...Map.groupBy(samples, ({ point }) =>
      Math.min(CROWN_SLICE_COUNT - 1, Math.floor((point[1] - foot) / sliceHeight)),
    ),
  ].toSorted(([firstSlice], [secondSlice]) => firstSlice - secondSlice);
  const rings = slices.map(([slice, sliceSamples]): LoftRing => {
    const xs = getSorted(sliceSamples.map(({ point }) => point[0]));
    const zs = getSorted(sliceSamples.map(({ point }) => point[2]));
    return [
      foot + slice * sliceHeight,
      getQuantile(xs, CROWN_EDGE_SHARE),
      getQuantile(zs, CROWN_EDGE_SHARE),
      getQuantile(xs, 1 - CROWN_EDGE_SHARE),
      getQuantile(zs, 1 - CROWN_EDGE_SHARE),
    ];
  });
  const footRing = takeOne(rings, 0);
  const headRing = takeOne(rings, rings.length - 1);
  const profile = isConifer
    ? [
        toNarrowed(footRing, foot, 0),
        ...rings.flatMap((ring, index) => {
          const next = rings[index + 1];
          return [ring, toNarrowed(next ?? ring, ring[0] + sliceHeight, next ? CROWN_TIER_HEAD_SHARE : 0)];
        }),
      ]
    : [
        toNarrowed(footRing, foot, 0),
        ...rings.map((ring) => toNarrowed(ring, ring[0] + sliceHeight / 2, 1)),
        toNarrowed(headRing, head, 0),
      ];
  const outer = slices.flatMap(([, sliceSamples]) => {
    const middle = getQuantile(getSorted(sliceSamples.map(({ reach }) => reach)), 1 / 2);
    return sliceSamples.filter(({ reach }) => reach >= middle);
  });
  return {
    color: new Color().setRGB(...computeMeanVector(outer.map(({ colour }) => colour))).getHex(),
    isPassable: true,
    outline: CROWN_OUTLINE,
    rings: simplifyPath(profile, CROWN_TOLERANCE_SHARE * (head - foot)).map(
      ([height, minX, minZ, maxX, maxZ]): LoftRing => [
        roundFitted(height),
        roundFitted(minX),
        roundFitted(minZ),
        roundFitted(maxX),
        roundFitted(maxZ),
      ],
    ),
    rotation: [0, 0, 0, 1],
  };
};
