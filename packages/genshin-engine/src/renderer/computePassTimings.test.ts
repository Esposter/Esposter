import { computePassTimings } from "#src/renderer/computePassTimings";
import { describe, expect, test } from "vitest";

describe(computePassTimings, () => {
  test("sums a pass within a frame and averages it over frames", () => {
    expect.hasAssertions();

    expect(
      computePassTimings([
        { frame: 1, label: "a", milliseconds: 1 },
        { frame: 1, label: "a", milliseconds: 1 },
        { frame: 2, label: "a", milliseconds: 1 },
      ]),
    ).toStrictEqual({ a: 1.5 });
  });
});
