// Visits every pixel within `radius` of `pixel` in a frame of `size`, clamped to its edges, row by row
// A visit that returns true ends the walk, which then returns true too
export const walkWindow = (
  pixel: number,
  radius: number,
  { height, width }: { height: number; width: number },
  visit: (neighbour: number) => boolean | undefined,
): boolean => {
  const [column, row] = [pixel % width, Math.floor(pixel / width)];
  const firstColumn = Math.max(0, column - radius);
  const lastColumn = Math.min(width - 1, column + radius);
  const lastRow = Math.min(height - 1, row + radius);
  for (let neighbourRow = Math.max(0, row - radius); neighbourRow <= lastRow; neighbourRow++)
    for (let neighbourColumn = firstColumn; neighbourColumn <= lastColumn; neighbourColumn++)
      if (visit(neighbourRow * width + neighbourColumn)) return true;
  return false;
};
