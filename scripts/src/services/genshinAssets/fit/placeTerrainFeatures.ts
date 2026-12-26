import type { TerrainFeatureShape } from "#src/models/genshinAssets/fit/TerrainFeatureShape";
import type { TerrainResidualGrid } from "#src/models/genshinAssets/fit/TerrainResidualGrid";
import type { TerrainFeature } from "genshin-engine";

import { getTerrainFeatureBlend } from "genshin-engine";

// The most features of one kind a fit places, and the least share of the residual's squared error a feature must take
// Off to be placed: the deepest stop whose features still take as much error off for what they cost a vertex to read
// As the hills' narrowest rung does (scene derivation's "Each region's ground")
const MAX_FEATURES = 200;
const MIN_GAIN_SHARE = 0.001;
// Places features greedily on a residual grid: each round, the shape and centre whose profile, fitted to the residual
// It covers by least squares, takes the most squared error off is a feature at that fitted height, and its exact height
// Is then taken from the residual before the next round. A shape whose profile is flat fits the mean of what it covers.
// A shape is a candidate at a centre only where every sample it covers is fitted ground. A candidate's fit is kept from
// Round to round and read again only where it meets the box round every sample the last feature reached, past which
// Nothing can have moved it.
// Returns the features and the residual they leave
export const placeTerrainFeatures = <TFeature extends TerrainFeature>(
  grid: TerrainResidualGrid,
  shapes: readonly TerrainFeatureShape<TFeature>[],
): { features: TFeature[]; remainder: TerrainResidualGrid } => {
  const { originX, originZ, size, step } = grid;
  const values = Float64Array.from(grid.values);
  const features: TFeature[] = [];
  const shapeCandidates = shapes.map(({ createFeature, offsets, reach, spacing }) => {
    const shifts = Int32Array.from(offsets, ([rowShift, columnShift]) => rowShift * size + columnShift);
    const weights = Float64Array.from(offsets, (offset) => offset[2]);
    const centres: number[] = [];
    for (let row = reach; row < size - reach; row += spacing)
      for (let column = reach; column < size - reach; column += spacing) {
        const centre = row * size + column;
        if (shifts.every((shift) => Number.isFinite(values[centre + shift]))) centres.push(centre);
      }
    return {
      centres,
      createFeature,
      reach,
      shifts,
      sums: new Float64Array(centres.length),
      weights,
      weightSquares: weights.reduce((sum, weight) => sum + weight ** 2, 0),
    };
  });
  // The rows and columns the last feature reached, which is the whole grid before the first
  let changed = { maxColumn: size - 1, maxRow: size - 1, minColumn: 0, minRow: 0 };
  while (features.length < MAX_FEATURES) {
    const squaresTotal = values.reduce((sum, value) => (Number.isFinite(value) ? sum + value ** 2 : sum), 0);
    let bestGain = 0;
    let best: TFeature | undefined;
    for (const { centres, createFeature, reach, shifts, sums, weights, weightSquares } of shapeCandidates)
      for (const [index, centre] of centres.entries()) {
        const column = centre % size;
        const row = Math.floor(centre / size);
        if (
          row + reach >= changed.minRow &&
          row - reach <= changed.maxRow &&
          column + reach >= changed.minColumn &&
          column - reach <= changed.maxColumn
        ) {
          let sum = 0;
          for (let offset = 0; offset < shifts.length; offset++)
            sum += (weights[offset] ?? 0) * (values[centre + (shifts[offset] ?? 0)] ?? 0);
          sums[index] = sum;
        }
        const sum = sums[index] ?? 0;
        const gain = sum ** 2 / weightSquares;
        if (gain <= bestGain) continue;
        bestGain = gain;
        best = createFeature(originX + column * step, originZ + row * step, sum / weightSquares);
      }
    if (!best || bestGain < MIN_GAIN_SHARE * squaresTotal) break;
    features.push(best);
    changed = { maxColumn: -1, maxRow: -1, minColumn: size, minRow: size };
    for (const [index, value] of values.entries()) {
      if (!Number.isFinite(value)) continue;
      const column = index % size;
      const row = Math.floor(index / size);
      const blend = getTerrainFeatureBlend(best.kind, best, originX + column * step, originZ + row * step);
      if (blend === 0) continue;
      values[index] = value - best.height * blend;
      changed = {
        maxColumn: Math.max(changed.maxColumn, column),
        maxRow: Math.max(changed.maxRow, row),
        minColumn: Math.min(changed.minColumn, column),
        minRow: Math.min(changed.minRow, row),
      };
    }
  }
  return { features, remainder: { ...grid, values } };
};
