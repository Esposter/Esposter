import { computeGradeLut } from "#src/post/computeGradeLut";
import { NEUTRAL_GRADE_OPTIONS } from "#src/post/constants";
import { describe, expect, test } from "vitest";

describe(computeGradeLut, () => {
  test("is the identity at neutral values", () => {
    expect.hasAssertions();

    expect(computeGradeLut(NEUTRAL_GRADE_OPTIONS, 2)).toStrictEqual(
      Uint8Array.from([
        0, 0, 0, 255, 255, 0, 0, 255, 0, 255, 0, 255, 255, 255, 0, 255, 0, 0, 255, 255, 255, 0, 255, 255, 0, 255, 255,
        255, 255, 255, 255, 255,
      ]),
    );
  });

  test("greys by luminance and tints the shadows without reaching white", () => {
    expect.hasAssertions();

    expect(computeGradeLut({ ...NEUTRAL_GRADE_OPTIONS, saturation: 0, shadowTint: [0, 0, 1] }, 2)).toStrictEqual(
      Uint8Array.from([
        0, 0, 255, 255, 54, 54, 212, 255, 182, 182, 203, 255, 237, 237, 238, 255, 18, 18, 238, 255, 73, 73, 203, 255,
        201, 201, 212, 255, 255, 255, 255, 255,
      ]),
    );
  });
});
