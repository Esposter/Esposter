import { takeOne } from "@esposter/shared";

// The values a grid holds, fitted along its fastest axis to fewer points that a line is drawn between, by least
// Squares. Each point's own weight and its neighbour's make a tridiagonal system, solved by one sweep down and one
// Back. The fitted axis comes out as the slowest, so fitting a cube's three in turn leaves them in their first order
export const fitLeadingAxis = (values: Float64Array, valueCount: number, pointCount: number): Float64Array => {
  const step = (pointCount - 1) / (valueCount - 1);
  const samples = Array.from({ length: valueCount }, (_value, index) => {
    const point = Math.min(Math.floor(index * step), pointCount - 2);
    return { point, share: index * step - point };
  });
  const diagonal = new Float64Array(pointCount);
  const neighbour = new Float64Array(pointCount);
  for (const { point, share } of samples) {
    diagonal[point] = takeOne(diagonal, point) + (1 - share) ** 2;
    diagonal[point + 1] = takeOne(diagonal, point + 1) + share ** 2;
    neighbour[point] = takeOne(neighbour, point) + share * (1 - share);
  }
  for (let point = 1; point < pointCount; point++)
    diagonal[point] = takeOne(diagonal, point) - takeOne(neighbour, point - 1) ** 2 / takeOne(diagonal, point - 1);
  const lineCount = values.length / valueCount;
  const fitted = new Float64Array(lineCount * pointCount);
  for (let line = 0; line < lineCount; line++) {
    const points = new Float64Array(pointCount);
    for (const [index, { point, share }] of samples.entries()) {
      const value = takeOne(values, line * valueCount + index);
      points[point] = takeOne(points, point) + (1 - share) * value;
      points[point + 1] = takeOne(points, point + 1) + share * value;
    }
    for (let point = 1; point < pointCount; point++)
      points[point] =
        takeOne(points, point) -
        (takeOne(neighbour, point - 1) / takeOne(diagonal, point - 1)) * takeOne(points, point - 1);
    for (let point = pointCount - 1; point >= 0; point--) {
      const next = point < pointCount - 1 ? takeOne(neighbour, point) * takeOne(points, point + 1) : 0;
      points[point] = (takeOne(points, point) - next) / takeOne(diagonal, point);
      fitted[point * lineCount + line] = takeOne(points, point);
    }
  }
  return fitted;
};
