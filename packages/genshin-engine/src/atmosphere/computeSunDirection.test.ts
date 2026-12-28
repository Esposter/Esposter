import type { SunPath } from "#src/models/atmosphere/SunPath";

import { computeSunDirection } from "#src/atmosphere/computeSunDirection";
import { MathUtils, Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(computeSunDirection, () => {
  const sunPath: SunPath = { declination: 0, heading: 0, lean: 0 };

  test("the sun is due east at dawn", () => {
    expect.hasAssertions();

    const { z } = computeSunDirection(360, sunPath, new Vector3());

    expect(z).toBe(1);
  });

  test("the sun is highest at noon, lower by its path's lean and its declination", () => {
    expect.hasAssertions();

    const [declination, lean] = [0.1, 0.5];
    const { x, y } = computeSunDirection(720, { ...sunPath, declination, lean }, new Vector3());

    expect(Math.atan2(y, x)).toBeCloseTo(Math.PI / 2 - lean - declination);
  });

  test("the noon sun stands at its path's heading", () => {
    expect.hasAssertions();

    const heading = MathUtils.degToRad(-30);
    const { x, z } = computeSunDirection(720, { ...sunPath, heading, lean: 0.5 }, new Vector3());

    expect(Math.atan2(z, x)).toBeCloseTo(heading);
  });
});
