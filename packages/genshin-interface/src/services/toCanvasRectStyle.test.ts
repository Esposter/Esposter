import { toCanvasRectStyle } from "#src/services/toCanvasRectStyle";
import { describe, expect, test } from "vitest";

describe(toCanvasRectStyle, () => {
  test("places a piece anchored to its parent's lower right by its pivot, from the foot up", () => {
    expect.hasAssertions();

    const style = toCanvasRectStyle({
      anchorMax: [1, 0],
      anchorMin: [1, 0],
      pivot: [1, 0],
      position: [-1, 1],
      size: [2, 3],
    });

    expect(style).toStrictEqual({
      bottom: "calc(0px + 0 * 100% + 1 * var(--canvas-unit))",
      height: "calc(0 * 100% + 3 * var(--canvas-unit))",
      left: "calc(0px + 1 * 100% + -3 * var(--canvas-unit))",
      position: "absolute",
      width: "calc(0 * 100% + 2 * var(--canvas-unit))",
    });
  });
});
