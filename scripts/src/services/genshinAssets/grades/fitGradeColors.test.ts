import { GRADE_TABLE_SIZE } from "#src/services/genshinAssets/grades/constants";
import { fitGradeColors } from "#src/services/genshinAssets/grades/fitGradeColors";
import { BYTE } from "#src/services/shared/constants";
import { computeGradeLut, NEUTRAL_GRADE_OPTIONS } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(fitGradeColors, () => {
  const width = GRADE_TABLE_SIZE ** 2;

  test("a table that changes no colour fits the neutral cube", () => {
    expect.hasAssertions();

    const data = Buffer.from(
      Array.from({ length: GRADE_TABLE_SIZE * width }, (_value, pixel) => {
        const column = pixel % width;
        return [
          column % GRADE_TABLE_SIZE,
          GRADE_TABLE_SIZE - 1 - Math.floor(pixel / width),
          Math.floor(column / GRADE_TABLE_SIZE),
        ].map((texel) => (texel * BYTE) / (GRADE_TABLE_SIZE - 1));
      }).flat(),
    );
    const colors = fitGradeColors({ data, info: { channels: 3, height: GRADE_TABLE_SIZE, width } });
    const neutral = computeGradeLut(NEUTRAL_GRADE_OPTIONS);

    expect(colors).toStrictEqual(colors.map((_color, texel) => Buffer.from(neutral).readUIntBE(texel * 4, 3)));
  });
});
