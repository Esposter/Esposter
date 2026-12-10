import { computePartSurfaces } from "#src/services/genshinAssets/fit/computePartSurfaces";
import { describe, expect, test } from "vitest";

describe(computePartSurfaces, () => {
  test("fits each part apart, leaving out the samples of no part and of no weight", () => {
    expect.hasAssertions();

    expect(
      computePartSurfaces([
        { colour: [255, 255, 255], part: "a", weight: 1 },
        { colour: [100, 100, 100], part: "b", weight: 3 },
        { colour: [0, 0, 0], part: "", weight: 1 },
        { colour: [50, 50, 50], part: "b", weight: 0 },
      ]),
    ).toStrictEqual({
      a: { color: "#ffffff", palette: [{ color: "#ffffff", share: 1 }] },
      b: { color: "#646464", palette: [{ color: "#646464", share: 1 }] },
    });
  });
});
