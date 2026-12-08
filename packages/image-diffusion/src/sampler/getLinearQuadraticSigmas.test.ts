import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { describe, expect, test } from "vitest";

describe(getLinearQuadraticSigmas, () => {
  const STEPS = 8;

  test("spaces an eight-step schedule the way ComfyUI's linear_quadratic does", () => {
    expect.hasAssertions();

    expect(getLinearQuadraticSigmas(STEPS).map((sigma) => Number(sigma.toFixed(6)))).toStrictEqual([
      1, 0.99375, 0.9875, 0.98125, 0.975, 0.909375, 0.725, 0.421875, 0,
    ]);
  });
});
