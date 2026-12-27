import { computeCloudShadowField } from "#src/atmosphere/computeCloudShadowField";
import { describe, expect, test } from "vitest";

describe(computeCloudShadowField, () => {
  const resolution = 8;

  test("a cover is the share of the ground that stands under it, whatever the seed", () => {
    expect.hasAssertions();

    const shares = [0, 1].map((seed) => {
      const field = computeCloudShadowField(resolution, seed);
      return field.filter((value) => value < 0.25).length / field.length;
    });

    expect(shares).toStrictEqual([0.25, 0.25]);
  });

  test("lays its banks elsewhere for another seed", () => {
    expect.hasAssertions();

    expect(computeCloudShadowField(resolution, 0)).not.toStrictEqual(computeCloudShadowField(resolution, 1));
  });
});
