import { compareOutlineTimings } from "#src/services/engineProbe/compareOutlineTimings";
import { describe, expect, test } from "vitest";

describe(compareOutlineTimings, () => {
  const reading = (outlines: boolean, median: number, frames = 2) => ({
    frames: { "Outline Pass": frames },
    median: { "Outline Pass": median },
    messages: [],
    outlines,
    tier: "a",
    timedFrames: 2,
  });

  test("reverses the pair and keeps a negative difference despite clock drift", async () => {
    expect.hasAssertions();

    const order: boolean[] = [];
    const report = await compareOutlineTimings("a", false, (enabled) => {
      order.push(enabled);
      return Promise.resolve(reading(enabled, order.length * 2 - Number(enabled)));
    });

    expect(order).toStrictEqual([false, true, true, false]);
    expect(report.pairs.map(({ deltaMs }) => deltaMs)).toStrictEqual([1, -3]);
    expect(report.outlineCostMs).toBe(-1);
  });

  test("refuses a median missing a scene sample", async () => {
    expect.hasAssertions();

    await expect(
      compareOutlineTimings("a", true, (enabled) => Promise.resolve(reading(enabled, 1, 1))),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, Incomplete or mismatched outline measurement]`,
    );
  });
});
