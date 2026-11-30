import { computeCollectorPoints } from "#src/services/gadget/computeCollectorPoints";
import { describe, expect, test } from "vitest";

describe(computeCollectorPoints, () => {
  test("a collector stores its points up to its maximum", () => {
    expect.hasAssertions();

    expect(computeCollectorPoints(4, 2, 5)).toBe(5);
    expect(computeCollectorPoints(1, 2, 5)).toBe(3);
  });
});
