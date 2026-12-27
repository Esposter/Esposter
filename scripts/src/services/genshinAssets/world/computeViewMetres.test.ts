import { computeViewMetres } from "#src/services/genshinAssets/world/computeViewMetres";
import { CAPITAL_VIEW_METRES } from "#src/services/genshinAssets/world/constants";
import { describe, expect, test } from "vitest";

describe(computeViewMetres, () => {
  const place = { x: 1, z: 1 };

  test("reaches the farthest camera a reference is shot from", () => {
    expect.hasAssertions();

    expect(computeViewMetres(place, [place, { x: 1, z: -CAPITAL_VIEW_METRES }])).toBe(CAPITAL_VIEW_METRES + 1);
  });

  test("is the capital's view where every camera stands within it", () => {
    expect.hasAssertions();

    expect(computeViewMetres(place, [])).toBe(CAPITAL_VIEW_METRES);
  });
});
