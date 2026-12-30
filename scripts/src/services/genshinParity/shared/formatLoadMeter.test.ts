import type { LoadBudget } from "#src/models/genshinParity/LoadBudget";
import type { LoadReading } from "#src/models/genshinParity/page/LoadReading";

import { formatLoadMeter } from "#src/services/genshinParity/shared/formatLoadMeter";
import { describe, expect, test } from "vitest";

const reading = (isFailed: boolean, longestFrameMs = 0): LoadReading => ({
  bench: {
    gameDataBytes: 0,
    gameDataRequests: 0,
    geometries: 0,
    kindCounts: {},
    longestFrameMs,
    longFrameMs: 0,
    measures: [{ duration: 1, isFailed, name: "a", tileCount: 0 }],
    programs: 0,
    requests: 0,
    textures: 0,
    totalBytes: 0,
  },
  readyMs: 0,
});

describe(formatLoadMeter, () => {
  test("passes a load within budget whose steps all settled", () => {
    expect.hasAssertions();

    expect(formatLoadMeter(reading(false), undefined, "a").isOver).toBe(false);
  });

  test("fails a load with a failed step, though every figure is within budget", () => {
    expect.hasAssertions();

    expect(formatLoadMeter(reading(true), undefined, "a").isOver).toBe(true);
  });

  test("fails a crossing with a failed step after a successful initial load", () => {
    expect.hasAssertions();

    const crossing = { bench: reading(true).bench, settledMs: 1 };

    expect(formatLoadMeter({ ...reading(false), crossing }, undefined, "a").isOver).toBe(true);
  });

  test("fails a crossing with a frame past its budget on the budget's own machine alone", () => {
    expect.hasAssertions();

    const crossing = { bench: reading(false, 2).bench, settledMs: 1 };
    const budget: LoadBudget = {
      crossings: { a: { gameDataBytes: 0, longestFrameMs: 1, requests: 0, tileCount: 0 } },
      gameDataBytes: 0,
      geometries: 0,
      machine: "a",
      objects: 0,
      programs: 0,
      readyMs: 0,
      requests: 0,
      textures: 0,
    };
    const checkIsOver = (machine: string) =>
      formatLoadMeter({ ...reading(false), crossing }, budget, machine, "a").isOver;

    expect(checkIsOver("a")).toBe(true);
    expect(checkIsOver("b")).toBe(false);
  });
});
