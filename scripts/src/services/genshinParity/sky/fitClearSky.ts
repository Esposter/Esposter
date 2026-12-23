import { accumulateNormalEquations } from "#src/services/genshinParity/shared/accumulateNormalEquations";
import { computeTerms } from "#src/services/genshinParity/sky/computeTerms";
import { solveLinearSystem } from "#src/services/recreation/solve/solveLinearSystem";

// The share of the fit's error weighted where a pixel stands over it rather than under it, short of the cloud's ratio:
// Clouds only ever stand over their sky, so a fit weighing them a tenth as much as the sky under it settles on the
// Clear tail, and a pixel past the ratio, a cloud, is not weighed at all
const OVER_WEIGHT = 0.1;
const ITERATION_COUNT = 12;
// A sky's clear luminance at every pixel, as the logarithm a smooth surface fits to its masked pixels' logarithms by
// Asymmetric least squares: each pass weighs a pixel over the surface a tenth as much as one under it and a cloud, past
// The ratio, not at all, so the surface sinks through the clouds to the clear sky between them however the sky's
// Gradient runs across the frame, where a percentile a band of rows at a time takes the bright side of a band toward
// The sun for cloud
export const fitClearSky = (
  luminance: Float32Array,
  mask: Uint8Array,
  width: number,
  height: number,
  cloudRatio: number,
): Float32Array => {
  const logRatio = Math.log(cloudRatio);
  // Each masked pixel as the fit's row, its weight set again by each pass
  const rows: { row: number[]; target: number; weight: number }[] = [];
  for (let pixel = 0; pixel < width * height; pixel++)
    if (mask[pixel])
      rows.push({
        row: computeTerms(((pixel % width) / width) * 2 - 1, (Math.floor(pixel / width) / height) * 2 - 1),
        target: Math.log(Math.max(luminance[pixel] ?? 0, Number.EPSILON)),
        weight: 1,
      });
  const termCount = computeTerms(0, 0).length;
  let coefficients = Array.from({ length: termCount }, () => 0);
  for (let iteration = 0; iteration < ITERATION_COUNT; iteration++) {
    const { gram: normal, right: vector } = accumulateNormalEquations(rows, termCount);
    const solved = solveLinearSystem(normal, vector) ?? coefficients;
    coefficients = solved;
    for (const fitted of rows) {
      const over = fitted.target - fitted.row.reduce((sum, term, index) => sum + term * (solved[index] ?? 0), 0);
      if (over > logRatio) fitted.weight = 0;
      else fitted.weight = over > 0 ? OVER_WEIGHT : 1;
    }
  }
  return Float32Array.from({ length: width * height }, (_value, pixel) =>
    computeTerms(((pixel % width) / width) * 2 - 1, (Math.floor(pixel / width) / height) * 2 - 1).reduce(
      (sum, term, index) => sum + term * (coefficients[index] ?? 0),
      0,
    ),
  );
};
