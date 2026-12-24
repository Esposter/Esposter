import type { ScenePlane } from "#src/models/genshinParity/display/ScenePlane";

import { takeOne } from "@esposter/shared";

// A plane averaged down to the size given, each of its pixels the mean of the area it covers
export const shrinkScenePlane = (
  { data, height, width }: ScenePlane,
  toWidth: number,
  toHeight: number,
): ScenePlane => {
  const columnSpan = width / toWidth;
  const rowSpan = height / toHeight;
  const shrunk = new Float32Array(toWidth * toHeight);
  for (let pixel = 0; pixel < shrunk.length; pixel++) {
    const left = (pixel % toWidth) * columnSpan;
    const top = Math.floor(pixel / toWidth) * rowSpan;
    const right = Math.min(left + columnSpan, width);
    const bottom = Math.min(top + rowSpan, height);
    let sum = 0;
    for (let row = Math.floor(top); row < bottom; row++) {
      const rowShare = Math.min(row + 1, bottom) - Math.max(row, top);
      for (let column = Math.floor(left); column < right; column++)
        sum += takeOne(data, row * width + column) * rowShare * (Math.min(column + 1, right) - Math.max(column, left));
    }
    shrunk[pixel] = sum / (columnSpan * rowSpan);
  }
  return { data: shrunk, height: toHeight, width: toWidth };
};
