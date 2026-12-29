import { toGradeLut } from "#src/services/world/toGradeLut";
import { GRADE_SIZE } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(toGradeLut, () => {
  test("writes each colour's red, green and blue into its texel, whole", () => {
    expect.hasAssertions();

    const gradeLut = toGradeLut(
      Array.from({ length: GRADE_SIZE ** 3 }, (_value, index) => (index === 1 ? 0x010203 : 0)),
    );

    expect([...gradeLut.subarray(0, 8)]).toStrictEqual([0, 0, 0, 255, 1, 2, 3, 255]);
  });
});
