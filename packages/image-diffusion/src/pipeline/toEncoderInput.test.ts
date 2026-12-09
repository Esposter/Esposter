import { toEncoderInput } from "#src/pipeline/toEncoderInput";
import { describe, expect, test } from "vitest";

describe(toEncoderInput, () => {
  // Two pixels side by side: the first has no red and full green, the second full red and no green
  const PIXELS = Uint8ClampedArray.of(0, 255, 0, 255, 255, 0, 0, 255);

  test("the picture becomes channel-first values from minus one to one, with its alpha left out", () => {
    expect.hasAssertions();

    const input = toEncoderInput(PIXELS, 2, 1);

    expect(input.dims).toStrictEqual([1, 3, 1, 2]);
    expect(input.data).toStrictEqual(Float32Array.of(-1, 1, 1, -1, -1, -1));
  });
});
