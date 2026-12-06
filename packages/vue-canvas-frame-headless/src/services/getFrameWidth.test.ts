import { getFrameWidth } from "#src/services/getFrameWidth";
import { describe, expect, test } from "vitest";

describe(getFrameWidth, () => {
  const leastWidth = 2;

  test.each([
    { expected: 3, paneWidth: 3, title: "fill returns the pane width when the pane is wider than the least width" },
    { expected: leastWidth, paneWidth: 1, title: "fill returns the least width when the pane is narrower" },
  ])("$title", ({ expected, paneWidth }) => {
    expect.hasAssertions();

    expect(getFrameWidth({ isFill: true, paneWidth, width: leastWidth })).toBe(expected);
  });

  test("a fixed width ignores the pane", () => {
    expect.hasAssertions();

    expect(getFrameWidth({ isFill: false, paneWidth: 3, width: 1 })).toBe(1);
    expect(getFrameWidth({ isFill: false, paneWidth: 1, width: 3 })).toBe(3);
  });
});
