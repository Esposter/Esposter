import type { ScenePlane } from "#src/models/genshinParity/display/ScenePlane";

import { takeOne } from "@esposter/shared";

// A plane read through the bilinear filter at a point given as shares of its width and height, its edge held past it
export const sampleScenePlane = (
  { data, height, width }: ScenePlane,
  horizontalShare: number,
  verticalShare: number,
): number => {
  const x = Math.min(Math.max(horizontalShare * width - 0.5, 0), width - 1);
  const y = Math.min(Math.max(verticalShare * height - 0.5, 0), height - 1);
  const [column, row] = [Math.floor(x), Math.floor(y)];
  const [nextColumn, nextRow] = [Math.min(column + 1, width - 1), Math.min(row + 1, height - 1)];
  const readRow = (index: number): number =>
    takeOne(data, index * width + column) * (1 - x + column) + takeOne(data, index * width + nextColumn) * (x - column);
  return readRow(row) * (1 - y + row) + readRow(nextRow) * (y - row);
};
