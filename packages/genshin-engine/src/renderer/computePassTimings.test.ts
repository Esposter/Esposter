import { computePassTimings } from "#src/renderer/computePassTimings";
import { describe, expect, test } from "vitest";

describe(computePassTimings, () => {
  test("sums a pass within a frame and averages it over frames", () => {
    expect.hasAssertions();

    const passLabelMap = new Map([
      ["c:0:2:f1", ""],
      ["r:0:1:f1", "a"],
      ["r:0:1:f2", "a"],
      ["r:1:1:f1", "a"],
    ]);

    expect(computePassTimings(passLabelMap, (uid) => (uid.startsWith("r:") ? 1 : undefined))).toStrictEqual({ a: 1.5 });
  });
});
