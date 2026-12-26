import type { ReliefCells } from "#src/models/genshinAssets/relief/ReliefCells";
import type { ReliefRamp } from "#src/models/genshinAssets/relief/ReliefRamp";
import type { ReliefSample } from "#src/models/genshinAssets/relief/ReliefSample";
import type { GroundPoint } from "genshin-engine";

import { fitReliefRamp } from "#src/services/genshinAssets/relief/fitReliefRamp";
import { readMapPicture } from "#src/services/genshinAssets/relief/readMapPicture";

// How many cells apart the picture is sampled either way: an area is still read at thousands of places
const SAMPLE_STEP = 4;
// Each area's colours by its index, fitted to what the game's own map paints over our ground. An area the painted map
// Does not reach has none
export const fitAreaReliefRamps = async (
  { columns, heights, rows, slopes }: ReliefCells,
  areaIndices: Uint8Array,
  toGamePlace: (column: number, row: number) => GroundPoint,
): Promise<Map<number, ReliefRamp>> => {
  const places: { cell: number; place: GroundPoint }[] = [];
  for (let row = 0; row < rows; row += SAMPLE_STEP)
    for (let column = 0; column < columns; column += SAMPLE_STEP) {
      const cell = row * columns + column;
      if (areaIndices[cell]) places.push({ cell, place: toGamePlace(column, row) });
    }
  const getColor = await readMapPicture(places.map(({ place }) => place));
  const areaSamplesMap = new Map<number, ReliefSample[]>();
  for (const { cell, place } of places) {
    const color = getColor(place);
    if (!color) continue;
    const areaIndex = areaIndices[cell] ?? 0;
    const samples = areaSamplesMap.get(areaIndex) ?? [];
    samples.push({ color, height: heights[cell] ?? 0, slope: slopes[cell] ?? 0 });
    areaSamplesMap.set(areaIndex, samples);
  }
  const areaRampMap = new Map<number, ReliefRamp>();
  for (const [areaIndex, samples] of areaSamplesMap) {
    const ramp = fitReliefRamp(samples);
    if (ramp) areaRampMap.set(areaIndex, ramp);
  }
  return areaRampMap;
};
