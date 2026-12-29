import type { LoadReading } from "#src/models/genshinParity/page/LoadReading";

import { formatLoadMeter } from "#src/services/genshinParity/shared/formatLoadMeter";
import { describe, expect, test } from "vitest";

const reading = (isFailed: boolean): LoadReading => ({
  bench: {
    gameDataBytes: 0,
    gameDataRequests: 0,
    geometries: 0,
    kindCounts: {},
    longestFrameMs: 0,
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
});
