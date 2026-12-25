import { computeHeldPlace } from "#src/services/map/computeHeldPlace";
import { describe, expect, test } from "vitest";

describe(computeHeldPlace, () => {
  const halfExtent = { x: 2, y: 1 };

  test("a place in view is not held", () => {
    expect.hasAssertions();

    expect(computeHeldPlace({ x: 2, y: -1 }, halfExtent)).toBeUndefined();
  });

  test("a place out of view is held where its line from the centre meets the edge, pointing along it", () => {
    expect.hasAssertions();

    expect({
      above: computeHeldPlace({ x: 0, y: -4 }, halfExtent),
      right: computeHeldPlace({ x: 4, y: 0 }, halfExtent),
    }).toStrictEqual({ above: { turn: 0, x: 0, y: -1 }, right: { turn: 90, x: 2, y: 0 } });
  });
});
