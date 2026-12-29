import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";

// What a flat sheet draws at the corners of a grid of even cells over it, row by row, none where a corner lies off it.
// `cell` is a cell's width and depth, and `origin` the corner the grid starts from, at the sheet's height
export interface SheetGrid {
  cell: readonly [width: number, depth: number];
  columnCount: number;
  origin: Vector;
  paints: readonly (SurfacePaint | undefined)[];
  rowCount: number;
}
