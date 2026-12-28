import type { SkyKeyframe } from "#src/models/atmosphere/SkyKeyframe";
import type { SunPath } from "#src/models/atmosphere/SunPath";

import { LEAST_LIGHT_HEIGHT } from "#src/atmosphere/constants";
import { createSkyState } from "#src/atmosphere/createSkyState";
import { sampleSkyState } from "#src/atmosphere/sampleSkyState";
import { Color } from "three";
import { describe, expect, test } from "vitest";

const createSkyKeyframe = (minutes: number, value: number): SkyKeyframe => ({
  cloudLitColor: new Color(value, value, value),
  cloudShadeColor: new Color(value, value, value),
  hemisphereGroundColor: new Color(value, value, value),
  hemisphereIntensity: value,
  hemisphereSkyColor: new Color(value, value, value),
  horizonColor: new Color(value, value, value),
  lightColor: new Color(value, value, value),
  lightIntensity: value,
  minutes,
  starIntensity: value,
  zenithColor: new Color(value, value, value),
});

describe(sampleSkyState, () => {
  const skyKeyframes = [createSkyKeyframe(0, 0), createSkyKeyframe(720, 1)];
  const sunPath: SunPath = { declination: 0, heading: 0, lean: 0 };

  test("blends between the keyframes either side", () => {
    expect.hasAssertions();

    const { lightIntensity, zenithColor } = sampleSkyState(skyKeyframes, 360, sunPath, createSkyState());

    expect({ lightIntensity, zenithColor }).toStrictEqual({
      lightIntensity: 0.5,
      zenithColor: new Color(0.5, 0.5, 0.5),
    });
  });

  test("blends a haze of its own out of the horizon's colour", () => {
    expect.hasAssertions();

    const [from, to] = [createSkyKeyframe(0, 0), { ...createSkyKeyframe(720, 1), fogColor: new Color(1, 0, 0) }];
    const { fogColor } = sampleSkyState([from, to], 360, sunPath, { ...createSkyState(), fogColor: new Color() });

    expect(fogColor).toStrictEqual(new Color(0.5, 0, 0));
  });

  test("a sky with no glow round its moon blends into one that has it", () => {
    expect.hasAssertions();

    const [from, to] = [createSkyKeyframe(0, 0), { ...createSkyKeyframe(720, 1), moonGlowColor: new Color(1, 0, 0) }];
    const { moonGlowColor } = sampleSkyState([from, to], 360, sunPath, {
      ...createSkyState(),
      moonGlowColor: new Color(),
    });

    expect(moonGlowColor).toStrictEqual(new Color(0.5, 0, 0));
  });

  test("wraps through midnight from the last keyframe to the first", () => {
    expect.hasAssertions();

    const { lightIntensity } = sampleSkyState(skyKeyframes, 1080, sunPath, createSkyState());

    expect(lightIntensity).toBe(0.5);
  });

  test("lights from the moon while the sun is down", () => {
    expect.hasAssertions();

    const { lightDirection, moonDirection } = sampleSkyState(skyKeyframes, 0, sunPath, createSkyState());

    expect(lightDirection).toStrictEqual(moonDirection);
  });

  test("the light stands no lower than its least height while its body sets", () => {
    expect.hasAssertions();

    const { lightDirection, sunDirection } = sampleSkyState(skyKeyframes, 1079, sunPath, createSkyState());

    expect(sunDirection.y).toBeLessThan(LEAST_LIGHT_HEIGHT);
    expect(lightDirection.y).toBe(LEAST_LIGHT_HEIGHT);
    expect(lightDirection.length()).toBeCloseTo(1);
  });
});
