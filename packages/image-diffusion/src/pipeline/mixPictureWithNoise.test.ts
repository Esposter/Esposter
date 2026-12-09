import { mixPictureWithNoise } from "#src/pipeline/mixPictureWithNoise";
import { describe, expect, test } from "vitest";

describe(mixPictureWithNoise, () => {
  const PICTURE = Float32Array.of(1, -1);
  const NOISE = Float32Array.of(3, 5);

  test("at a noise level of zero the picture is left as it is", () => {
    expect.hasAssertions();

    expect(mixPictureWithNoise(PICTURE, NOISE, 0)).toStrictEqual(PICTURE);
  });

  test("at a noise level of one only the noise is left", () => {
    expect.hasAssertions();

    expect(mixPictureWithNoise(PICTURE, NOISE, 1)).toStrictEqual(NOISE);
  });

  test("between them each value is the picture's share plus the noise's", () => {
    expect.hasAssertions();

    expect(mixPictureWithNoise(PICTURE, NOISE, 0.5)).toStrictEqual(Float32Array.of(2, 2));
  });
});
