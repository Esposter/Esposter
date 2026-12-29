import type { LabelledCells } from "#src/models/genshinAssets/fit/LabelledCells";

// A grid's cells, row by row, gathered into rectangles of one label each, as wide as each first cell's row lets it run
// And then as deep. A cell with no label is in none
export const mergeLabelledCells = <T>(labels: readonly (T | undefined)[], columnCount: number): LabelledCells<T>[] => {
  const freeLabels = [...labels];
  const rectangles: LabelledCells<T>[] = [];
  for (let cell = 0; cell < labels.length; cell++) {
    const label = freeLabels[cell];
    if (label === undefined) continue;
    const column = cell % columnCount;
    let width = 1;
    while (column + width < columnCount && freeLabels[cell + width] === label) width++;
    const checkIsRowAlike = (first: number): boolean => {
      for (let offset = 0; offset < width; offset++) if (freeLabels[first + offset] !== label) return false;
      return true;
    };
    let depth = 1;
    while (checkIsRowAlike(cell + depth * columnCount)) depth++;
    for (let row = 0; row < depth; row++)
      freeLabels.fill(undefined, cell + row * columnCount, cell + row * columnCount + width);
    rectangles.push({ column, depth, label, row: Math.floor(cell / columnCount), width });
  }

  return rectangles;
};
