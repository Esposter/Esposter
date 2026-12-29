import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { GRADE_TABLE_SIZE } from "#src/services/genshinAssets/grades/constants";
import { fitLeadingAxis } from "#src/services/genshinAssets/grades/fitLeadingAxis";
import { COLOUR_CHANNELS } from "#src/services/recreation/image/constants";
import { BYTE } from "#src/services/shared/constants";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { GRADE_SIZE } from "genshin-engine";
import { MathUtils } from "three";

const BYTE_BITS = 8;
// A grading table as the smaller cube a sky's grade is published as: the one that, read linearly between its texels as
// The post chain reads it, comes nearest the table over all of its own. Each texel is a colour, red along the cube
// Fastest, then green, then blue
export const fitGradeColors = ({ data, info }: Texture): number[] => {
  if (info.height !== GRADE_TABLE_SIZE || info.width !== GRADE_TABLE_SIZE ** 2)
    throw new InvalidOperationError(Operation.Read, "grading table", `is ${info.width} by ${info.height}`);
  const colors = Array.from({ length: GRADE_SIZE ** 3 }, () => 0);
  for (let channel = 0; channel < COLOUR_CHANNELS; channel++) {
    let values: Float64Array = Float64Array.from({ length: GRADE_TABLE_SIZE ** 3 }, (_value, index) => {
      const red = index % GRADE_TABLE_SIZE;
      const green = Math.floor(index / GRADE_TABLE_SIZE) % GRADE_TABLE_SIZE;
      const blue = Math.floor(index / GRADE_TABLE_SIZE ** 2);
      const pixel = (GRADE_TABLE_SIZE - 1 - green) * info.width + blue * GRADE_TABLE_SIZE + red;
      return takeOne(data, pixel * info.channels + channel);
    });
    for (let axis = 0; axis < COLOUR_CHANNELS; axis++) values = fitLeadingAxis(values, GRADE_TABLE_SIZE, GRADE_SIZE);
    for (const [index, value] of values.entries())
      colors[index] =
        takeOne(colors, index) |
        (Math.round(MathUtils.clamp(value, 0, BYTE)) << (BYTE_BITS * (COLOUR_CHANNELS - 1 - channel)));
  }
  return colors;
};
