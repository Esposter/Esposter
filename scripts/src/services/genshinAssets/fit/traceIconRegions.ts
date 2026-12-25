import type { Vector } from "#src/models/shared/Vector";
import type { WeaponIconRegion } from "genshin-world";

import { clusterVectors } from "#src/services/genshinAssets/fit/clusterVectors";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { seedClusterMeans } from "#src/services/genshinAssets/fit/seedClusterMeans";
import { traceCoveredGrid } from "#src/services/genshinAssets/fit/traceCoveredGrid";
import { STATUE_FIT_SEED } from "#src/services/genshinAssets/shared/constants";
import {
  WEAPON_ICON_COLOUR_COUNT,
  WEAPON_ICON_COLOUR_REACH,
  WEAPON_ICON_DECIMALS,
  WEAPON_ICON_TRACE_TOLERANCE,
} from "#src/services/genshinAssets/weapons/constants";
import { createSeededRandom } from "genshin-engine";
import { Color, SRGBColorSpace } from "three";

// The cells of a map within reach of a cell on a grid `cells` wide, itself among them. A reach past either edge of the
// Grid is no cell, not the next row's cell at the other edge
const getNear = <T>(cellMap: ReadonlyMap<number, T>, cell: number, cells: number): T[] => {
  const near: T[] = [];
  const cellRow = Math.floor(cell / cells);
  const cellColumn = cell % cells;
  for (let row = -WEAPON_ICON_COLOUR_REACH; row <= WEAPON_ICON_COLOUR_REACH; row++)
    for (let column = -WEAPON_ICON_COLOUR_REACH; column <= WEAPON_ICON_COLOUR_REACH; column++) {
      const nearRow = cellRow + row;
      const nearColumn = cellColumn + column;
      if (nearRow < 0 || nearRow >= cells || nearColumn < 0 || nearColumn >= cells) continue;
      const value = cellMap.get(nearRow * cells + nearColumn);
      if (value !== undefined) near.push(value);
    }
  return near;
};
const toMean = (colours: readonly Vector[]): Vector => {
  const [red, green, blue] = [0, 1, 2].map(
    (channel) => colours.reduce((sum, colour) => sum + (colour[channel] ?? 0), 0) / colours.length,
  );
  return [red ?? 0, green ?? 0, blue ?? 0];
};
// An icon's coloured cells as a few flat regions drawn one over another. Each cell takes the mean colour of the cells
// Within reach, the cells are grouped into the few colours nearest them, and each then joins the group commonest within
// Reach. The groups are laid largest first: the first region is the icon's whole outline, and each later one covers its
// Own group and every smaller one, so no gap opens between two where their edges are simplified apart
export const traceIconRegions = (cellColourMap: ReadonlyMap<number, Vector>, cells: number): WeaponIconRegion[] => {
  const places = [...cellColourMap.keys()];
  if (places.length === 0) return [];
  const colours = places.map((cell) => toMean(getNear(cellColourMap, cell, cells)));
  const means = seedClusterMeans(colours, WEAPON_ICON_COLOUR_COUNT, createSeededRandom(STATUE_FIT_SEED));
  const clusters = clusterVectors(colours, means);
  const cellClusterMap = new Map(places.map((cell, index) => [cell, clusters[index] ?? 0]));
  const groups = means.map((): { cells: number[]; colours: Vector[] } => ({ cells: [], colours: [] }));
  for (const [index, cell] of places.entries()) {
    const counts = means.map(() => 0);
    for (const cluster of getNear(cellClusterMap, cell, cells)) counts[cluster] = (counts[cluster] ?? 0) + 1;
    const group = groups[counts.indexOf(Math.max(...counts))];
    group?.cells.push(cell);
    group?.colours.push(colours[index] ?? [0, 0, 0]);
  }
  const layers = groups
    .filter((group) => group.cells.length > 0)
    .toSorted((firstGroup, secondGroup) => secondGroup.cells.length - firstGroup.cells.length);
  return layers.flatMap((layer, index) => {
    const covered = new Uint8Array(cells * cells);
    // The grid's rows run from the top, and a loop's y from the foot
    for (const cell of layers.slice(index).flatMap((above) => above.cells))
      covered[(cells - 1 - Math.floor(cell / cells)) * cells + (cell % cells)] = 1;
    const loops = traceCoveredGrid(covered, { height: cells, tolerance: WEAPON_ICON_TRACE_TOLERANCE, width: cells });
    if (loops.length === 0) return [];
    return [
      {
        color: new Color().setRGB(...toMean(layer.colours), SRGBColorSpace).getHex(),
        loops: loops.map((loop) =>
          loop.map(([x, y]): [number, number] => [
            roundFitted(x / cells, WEAPON_ICON_DECIMALS),
            roundFitted(y / cells, WEAPON_ICON_DECIMALS),
          ]),
        ),
      },
    ];
  });
};
