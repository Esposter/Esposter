import { mixSamples } from "#src/services/genshinParity/display/constants.test";
import { solveWhiteBalance } from "#src/services/genshinParity/display/solveWhiteBalance";
import { computeWhiteBalance } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(solveWhiteBalance, () => {
  test("finds the white balance the samples were shown through", async () => {
    expect.hasAssertions();

    // Two lights of their own colours, mixed in each pixel's own shares over albedos of their own, then balanced
    const whiteBalance = { temperature: -10, tint: 0 };
    const { whiteBalance: solved } = await solveWhiteBalance(mixSamples(computeWhiteBalance(whiteBalance)));

    expect(solved.temperature).toBeCloseTo(whiteBalance.temperature, 0);
    expect(solved.tint).toBeCloseTo(whiteBalance.tint, 0);
  });
});
