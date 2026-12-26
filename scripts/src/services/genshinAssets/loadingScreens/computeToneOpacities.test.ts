import { computeToneOpacities } from "#src/services/genshinAssets/loadingScreens/computeToneOpacities";
import { describe, expect, test } from "vitest";

describe(computeToneOpacities, () => {
  test("each layer adds what the ones under it leave of its tone", () => {
    expect.hasAssertions();

    // Half drawn, then a solid tone over it
    expect(computeToneOpacities(Float32Array.of(0, 0.5, 0.5, 1, 1), [0.25, 0.75])).toStrictEqual([0.5, 1]);
    // A quarter drawn, and half over it is a third of the rest
    expect(computeToneOpacities(Float32Array.of(0.25, 0.5), [0.125, 0.375])).toStrictEqual([0.25, 0.33]);
  });
});
