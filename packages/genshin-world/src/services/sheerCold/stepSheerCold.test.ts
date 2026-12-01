import type { SheerCold } from "#src/models/sheerCold/SheerCold";
import type { SheerColdStep } from "#src/models/sheerCold/SheerColdStep";

import { stepSheerCold } from "#src/services/sheerCold/stepSheerCold";
import { describe, expect, test } from "vitest";

const createSheerCold = (value: number, damageSeconds = 0): SheerCold => ({ damageSeconds, value });

describe(stepSheerCold, () => {
  const outOfCold: SheerColdStep = {
    antiColdRatio: 0,
    isHeated: false,
    isInCold: false,
    isSnowstorm: false,
    isSwimming: false,
  };
  const inCold: SheerColdStep = { ...outOfCold, isInCold: true };
  const heated: SheerColdStep = { ...inCold, isHeated: true };

  test("fill the gauge in the subzero climate", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(0);
    stepSheerCold(sheerCold, inCold, 2);

    expect(sheerCold.value).toBeCloseTo(2);
  });

  test("fill the gauge faster while swimming", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(0);
    stepSheerCold(sheerCold, { ...inCold, isSwimming: true }, 2);

    expect(sheerCold.value).toBeCloseTo(5.6);
  });

  test("fill the gauge faster in a snowstorm", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(0);
    stepSheerCold(sheerCold, { ...inCold, isSnowstorm: true }, 2);

    expect(sheerCold.value).toBeCloseTo(6);
  });

  test("suppress the fill with an anti-cold dish", () => {
    expect.hasAssertions();

    const filled = createSheerCold(0);
    stepSheerCold(filled, { ...inCold, antiColdRatio: -0.5 }, 2);
    const suppressed = createSheerCold(40);
    stepSheerCold(suppressed, { ...inCold, antiColdRatio: -1 }, 2);

    expect(filled.value).toBeCloseTo(1);
    expect(suppressed.value).toBe(40);
  });

  test("drain the gauge outside the climate with no heat", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(40);
    stepSheerCold(sheerCold, outOfCold, 2);

    expect(sheerCold.value).toBeCloseTo(30);
  });

  test("drain the gauge near heat, wherever it stands", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(80);
    stepSheerCold(sheerCold, heated, 2);
    const heatedOutOfCold = createSheerCold(80);
    stepSheerCold(heatedOutOfCold, { ...outOfCold, isHeated: true }, 2);

    expect(sheerCold.value).toBeCloseTo(30);
    expect(heatedOutOfCold.value).toBeCloseTo(30);
  });

  test("keep the gauge between none and its maximum", () => {
    expect.hasAssertions();

    const drained = createSheerCold(1);
    stepSheerCold(drained, heated, 10);
    const filled = createSheerCold(99);
    stepSheerCold(filled, inCold, 10);

    expect(drained.value).toBe(0);
    expect(filled.value).toBe(100);
  });

  test("count each interval it stays full", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(100);

    expect(stepSheerCold(sheerCold, inCold, 2)).toBe(2);
    expect(sheerCold.damageSeconds).toBe(0);
  });

  test("carry a part interval into the next step before counting it", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(100);

    expect(stepSheerCold(sheerCold, inCold, 0.5)).toBe(0);
    expect(stepSheerCold(sheerCold, inCold, 0.5)).toBe(1);
  });

  test("count no interval while the gauge is not full", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(0);

    expect(stepSheerCold(sheerCold, outOfCold, 10)).toBe(0);
  });

  test("clear the time toward the next interval once heat drains the gauge below full", () => {
    expect.hasAssertions();

    const sheerCold = createSheerCold(100, 1);
    stepSheerCold(sheerCold, { ...heated, isInCold: false }, 1);

    expect(sheerCold.damageSeconds).toBe(0);
  });
});
