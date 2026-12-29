import type { PlanPoint } from "#src/models/genshinAssets/fit/PlanPoint";

import { takeOne } from "@esposter/shared";

// A cell's corners in order round it, its sides' middles, each past the corner of its own index, and its own middle
const CORNERS: readonly PlanPoint[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
const SIDE_MIDDLES: readonly PlanPoint[] = [
  [1 / 2, 0],
  [1, 1 / 2],
  [1 / 2, 1],
  [0, 1 / 2],
];
const MIDDLE: PlanPoint = [1 / 2, 1 / 2];
// A unit cell cut among the labels of its corners, a convex polygon for each run of corners alike, which together cover
// It. Every side with two labels is cut at its middle, so the polygons of neighbouring cells meet with no gap
export const cutLabelledCell = <T>(labels: readonly T[]): { corners: PlanPoint[]; label: T }[] => {
  const count = CORNERS.length;
  const getLabel = (corner: number): T => takeOne(labels, (corner + count) % count);
  const starts = CORNERS.keys()
    .filter((corner) => getLabel(corner) !== getLabel(corner - 1))
    .toArray();
  if (starts.length === 0) return [{ corners: [...CORNERS], label: getLabel(0) }];
  return starts.map((start) => {
    const label = getLabel(start);
    let end = start + 1;
    while (getLabel(end) === label) end++;
    const corners = Array.from({ length: end - start }, (_corner, offset) =>
      takeOne(CORNERS, (start + offset) % count),
    );
    return {
      corners: [
        takeOne(SIDE_MIDDLES, (start - 1 + count) % count),
        ...corners,
        takeOne(SIDE_MIDDLES, (end - 1) % count),
        // One corner among three or more runs takes its quarter, whose last corner is the cell's middle
        ...(starts.length > 2 && corners.length === 1 ? [MIDDLE] : []),
      ],
      label,
    };
  });
};
