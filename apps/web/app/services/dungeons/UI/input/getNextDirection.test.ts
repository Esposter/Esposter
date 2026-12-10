import { getNextDirection } from "#src/services/dungeons/UI/input/getNextDirection";
import { Direction } from "grid-engine-headless";
import { describe, expect, test } from "vitest";

describe(getNextDirection, () => {
  const origin = { x: 0, y: 0 };

  test("faces the direction of a single step on either axis", () => {
    expect.hasAssertions();

    expect(getNextDirection(origin, { x: 0, y: -1 })).toBe(Direction.Up);
    expect(getNextDirection(origin, { x: 0, y: 1 })).toBe(Direction.Down);
    expect(getNextDirection(origin, { x: -1, y: 0 })).toBe(Direction.Left);
    expect(getNextDirection(origin, { x: 1, y: 0 })).toBe(Direction.Right);
  });

  test("faces nowhere when the next position is the current one", () => {
    expect.hasAssertions();

    expect(getNextDirection(origin, { x: 0, y: 0 })).toBe(Direction.None);
  });

  test("a diagonal step faces its vertical component", () => {
    expect.hasAssertions();

    expect(getNextDirection(origin, { x: 1, y: -1 })).toBe(Direction.Up);
    expect(getNextDirection(origin, { x: -1, y: 1 })).toBe(Direction.Down);
  });
});
