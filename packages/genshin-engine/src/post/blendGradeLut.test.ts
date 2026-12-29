import { blendGradeLut } from "#src/post/blendGradeLut";
import { computeGradeLut } from "#src/post/computeGradeLut";
import { NEUTRAL_GRADE_OPTIONS } from "#src/post/constants";
import { createGradeLutTexture } from "#src/post/createGradeLutTexture";
import { describe, expect, test } from "vitest";

describe(blendGradeLut, () => {
  test("a grade is written part way to the next, and whole at the end", () => {
    expect.hasAssertions();

    const neutral = computeGradeLut(NEUTRAL_GRADE_OPTIONS);
    const black = new Uint8Array(neutral.length);
    const gradeLutTexture = createGradeLutTexture();
    const { version } = gradeLutTexture;
    blendGradeLut(neutral, black, 0.5, gradeLutTexture);
    const halfWhite = gradeLutTexture.image.data?.at(-1);
    blendGradeLut(neutral, black, 1, gradeLutTexture);

    expect(halfWhite).toBe(128);
    expect(gradeLutTexture.image.data).toStrictEqual(black);
    expect(gradeLutTexture.version).toBe(version + 2);
  });
});
