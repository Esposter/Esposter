import { computeCubeLight } from "#src/services/genshinAssets/fit/computeCubeLight";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { describe, expect, test } from "vitest";

describe(computeCubeLight, () => {
  test("a cube brighter than its ice passes shows as much as the ice passes", () => {
    expect.hasAssertions();

    const white = createTexel(255, 255, 255, 255);
    const whole = computeCubeLight(white, 1);

    expect(whole).toBeCloseTo(0.504, 3);
    expect(computeCubeLight(white, 0.5)).toBeCloseTo(whole / 2, 6);
  });
});
