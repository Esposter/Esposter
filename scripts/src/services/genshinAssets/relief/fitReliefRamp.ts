import type { ReliefRamp } from "#src/models/genshinAssets/relief/ReliefRamp";
import type { ReliefSample } from "#src/models/genshinAssets/relief/ReliefSample";

import { computeMedianColor } from "#src/services/genshinAssets/relief/computeMedianColor";
import { CLIFF_SLOPE_END, CLIFF_SLOPE_START } from "#src/services/genshinAssets/relief/constants";
import { computeMedian } from "#src/services/recreation/statistics/computeMedian";

// The heights over the water the ground is cut at, in metres: the sea's depths, its shallows and the shore
const WATER_CUTS = [-40, -12, -3, 0, 3];
// The most stops the land above the shore is given, each over an equal share of its samples, and fewer where a share
// Would be too few to read a stop from
const LAND_STOP_COUNT = 6;
// The fewest samples a stop is read from. A band with fewer has no colour of its own
const MIN_STOP_SAMPLES = 12;
// An area's colours, each the middle of what the game's own map paints where our ground is of that height or slope. A
// Band the area holds too little of is left out, so its neighbours' colours meet across it
export const fitReliefRamp = (samples: readonly ReliefSample[]): ReliefRamp | undefined => {
  const gentle = samples.filter(({ slope }) => slope < CLIFF_SLOPE_START);
  const steep = samples.filter(({ slope }) => slope >= CLIFF_SLOPE_END);
  const shore = WATER_CUTS.at(-1) ?? 0;
  const bands = WATER_CUTS.map((cut, index) =>
    gentle.filter(({ height }) => height <= cut && height > (WATER_CUTS[index - 1] ?? Number.NEGATIVE_INFINITY)),
  );
  const land = gentle
    .filter(({ height }) => height > shore)
    .toSorted((firstSample, secondSample) => firstSample.height - secondSample.height);
  const stopSize = Math.max(MIN_STOP_SAMPLES, Math.ceil(land.length / LAND_STOP_COUNT));
  for (let start = 0; start < land.length; start += stopSize) bands.push(land.slice(start, start + stopSize));
  const stops = bands
    .filter((band) => band.length >= MIN_STOP_SAMPLES)
    .map((band) => ({
      color: computeMedianColor(band.map(({ color }) => color)),
      height: computeMedian(band.map(({ height }) => height)),
    }));
  const lastStop = stops.at(-1);
  if (!lastStop) return undefined;
  return {
    cliffColor: steep.length >= MIN_STOP_SAMPLES ? computeMedianColor(steep.map(({ color }) => color)) : lastStop.color,
    stops,
  };
};
