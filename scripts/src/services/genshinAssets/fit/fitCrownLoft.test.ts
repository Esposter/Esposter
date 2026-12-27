import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { fitCrownLoft } from "#src/services/genshinAssets/fit/fitCrownLoft";
import { CROWN_SLICE_COUNT } from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

const createCard = (width: number, foot: number, head: number): Vector[][] => [
  [
    [-width / 2, foot, 0],
    [width / 2, foot, 0],
    [width / 2, head, 0],
  ],
  [
    [-width / 2, foot, 0],
    [width / 2, head, 0],
    [-width / 2, head, 0],
  ],
  [
    [0, foot, -width / 2],
    [0, foot, width / 2],
    [0, head, width / 2],
  ],
  [
    [0, foot, -width / 2],
    [0, head, width / 2],
    [0, head, -width / 2],
  ],
];
const readFacePaint: MeshPaint["readFacePaint"] = (_face, _weights, up) => ({ colour: [up, up, up], glow: [0, 0, 0] });
const getWidths = (loft?: Loft) =>
  (loft?.rings ?? []).map(([height, minX, , maxX]) => ({ height, width: maxX - minX }));

describe(fitCrownLoft, () => {
  // Two cards crossed on the crown's axis, each as wide as the crown is at that height: a wide foot under a narrow head
  const WIDE = 4;
  const NARROW = 1;
  const HEIGHT = 6;
  const triangles = [...createCard(WIDE, 0, HEIGHT / 2), ...createCard(NARROW, HEIGHT / 2, HEIGHT)];
  const vertices = triangles.flat();
  const faces = triangles.map((_triangle, index): Vector => [index * 3, index * 3 + 1, index * 3 + 2]);
  const crown: MeshPaint = { faces, readFacePaint, readUp: () => 1, vertices };

  test("steps in where the crown's leaves do, and closes at its foot and its head", () => {
    expect.hasAssertions();

    const widths = getWidths(fitCrownLoft(crown, { isConifer: false }));
    const low = widths.filter(({ height }) => height > 0.5 && height < 2.5);
    const high = widths.filter(({ height }) => height > 3.5 && height < 5.5);

    expect(takeOne(widths, 0).width).toBe(0);
    expect(takeOne(widths, widths.length - 1).width).toBe(0);
    expect(Math.min(...low.map(({ width }) => width))).toBeGreaterThan(WIDE / 2);
    expect(Math.max(...high.map(({ width }) => width))).toBeLessThanOrEqual(NARROW);
  });

  test("draws a conifer in tiers, each drawn in under the skirt of the next", () => {
    expect.hasAssertions();

    const widths = getWidths(fitCrownLoft(crown, { isConifer: true }));
    const skirts = widths.filter(({ height, width }, index) => {
      const under = widths[index - 1];
      return under?.height === height && under.width < width;
    });

    expect(skirts).toHaveLength(CROWN_SLICE_COUNT);
  });

  test("is drawn by the way its mesh turns its leaves, not the way its cards stand", () => {
    expect.hasAssertions();

    expect(fitCrownLoft(crown, { isConifer: false })?.color).toBe(0xffffff);
    expect(fitCrownLoft({ ...crown, readUp: () => 0 }, { isConifer: false })?.color).toBe(0x000000);
  });

  test("leaves out what the leaves' texture cuts out", () => {
    expect.hasAssertions();

    const loft = fitCrownLoft(
      { ...crown, readFacePaint: (face, weights, up) => ({ ...readFacePaint(face, weights, up), isCutOut: true }) },
      { isConifer: false },
    );

    expect(loft).toBeUndefined();
  });
});
