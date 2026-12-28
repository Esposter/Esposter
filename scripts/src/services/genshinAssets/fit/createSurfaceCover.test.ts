import type { Vector } from "#src/models/shared/Vector";

import { createSurfaceCover } from "#src/services/genshinAssets/fit/createSurfaceCover";
import { describe, expect, test } from "vitest";

describe(createSurfaceCover, () => {
  const up: Vector = [0, 1, 0];
  // One level triangle at no height, facing up
  const checkIsShown = createSurfaceCover({
    faces: [[0, 1, 2]],
    vertices: [
      [0, 0, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
  });

  test("a triangle within the reach over or under a point shows there", () => {
    expect.hasAssertions();

    expect(checkIsShown([0.2, 0.5, 0.2], up, 1)).toBe(true);
    expect(checkIsShown([0.2, -0.5, 0.2], up, 1)).toBe(true);
    expect(checkIsShown([0.2, 2, 0.2], up, 1)).toBe(false);
  });

  test("a triangle beside a point leaves a hole there, however near it is", () => {
    expect.hasAssertions();

    expect(checkIsShown([-0.1, 0, 0.2], up, 1)).toBe(false);
  });

  test("a triangle that faces away leaves a hole", () => {
    expect.hasAssertions();

    expect(checkIsShown([0.2, 0, 0.2], [0, -1, 0], 1)).toBe(false);
  });
});
