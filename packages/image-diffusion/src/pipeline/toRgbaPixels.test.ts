import { toRgbaPixels } from "#src/pipeline/toRgbaPixels";
import { describe, expect, test } from "vitest";

describe(toRgbaPixels, () => {
  test("refuses a decoded image shorter than its three channels", () => {
    expect.hasAssertions();

    expect(() => toRgbaPixels(new Float32Array(0), 2, 2)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: toRgbaPixels, 0 decoded values cannot fill 2x2 RGB pixels]`,
    );
  });

  test("maps values in [-1, 1] to opaque channel bytes", () => {
    expect.hasAssertions();

    const pixels = toRgbaPixels(new Float32Array([-1, 1, 0]), 1, 1);

    expect([...pixels]).toStrictEqual([0, 255, 128, 255]);
  });
});
