import type { PlanPoint } from "#src/models/genshinAssets/fit/PlanPoint";

import { cutLabelledCell } from "#src/services/genshinAssets/fit/cutLabelledCell";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

// A polygon's area by its corners in order
const getArea = (corners: readonly PlanPoint[]): number =>
  corners.reduce((sum, [x, z], index) => {
    const [nextX, nextZ] = takeOne(corners, (index + 1) % corners.length);
    return sum + (x * nextZ - nextX * z) / 2;
  }, 0);

describe(cutLabelledCell, () => {
  test("keeps a cell of one label whole", () => {
    expect.hasAssertions();

    expect(cutLabelledCell([0, 0, 0, 0])).toStrictEqual([
      {
        corners: [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        label: 0,
      },
    ]);
  });

  test.each([
    { areas: [1 / 8, 7 / 8], labels: [0, 1, 1, 1] },
    { areas: [1 / 2, 1 / 2], labels: [0, 0, 1, 1] },
    { areas: [1 / 4, 1 / 4, 1 / 4, 1 / 4], labels: [0, 1, 0, 1] },
    { areas: [1 / 2, 1 / 4, 1 / 4], labels: [0, 0, 1, 2] },
    { areas: [1 / 4, 1 / 4, 1 / 4, 1 / 4], labels: [0, 1, 2, 3] },
  ])("covers the cell with each run of its corners $labels", ({ areas, labels }) => {
    expect.hasAssertions();

    const polygons = cutLabelledCell(labels);

    expect(polygons.map(({ corners }) => getArea(corners))).toStrictEqual(areas);
  });
});
