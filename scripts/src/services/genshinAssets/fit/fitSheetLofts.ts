import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { PlanPoint } from "#src/models/genshinAssets/fit/PlanPoint";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Loft } from "genshin-engine";

import { computePaintLightness } from "#src/services/genshinAssets/fit/computePaintLightness";
import { cutLabelledCell } from "#src/services/genshinAssets/fit/cutLabelledCell";
import { fitLoftPaint } from "#src/services/genshinAssets/fit/fitLoftPaint";
import { mergeLabelledCells } from "#src/services/genshinAssets/fit/mergeLabelledCells";
import { readSheetGrid } from "#src/services/genshinAssets/fit/readSheetGrid";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { LOFT_MIN_TREND, LOFT_OUTLINE_DECIMALS, LOFT_SHEET_CELL } from "#src/services/genshinAssets/shared/constants";

// The one face a loft of a single ring draws, its head
const HEAD_FACE = 1;
// A flat sheet, such as sea ice, as lofts one face thick. A sheet is painted by a map of its own that turns from one
// Colour to another in streaks no piece of its shape follows, so it is read at the corners of a grid over it, and each
// Is given to the lighter or the darker of its two paints. Cells whose corners are all alike are merged, and any other
// Is cut among them, at the sheet's edge as between its paints
export const fitSheetLofts = (sheet: Pick<MeshPaint, "faces" | "readFacePaint" | "vertices">): Loft[] => {
  const {
    cell: [cellWidth, cellDepth],
    columnCount,
    origin: [originX, height, originZ],
    paints,
    rowCount,
  } = readSheetGrid(sheet, LOFT_SHEET_CELL);
  const drawnPaints = paints.filter((paint) => paint !== undefined);
  const lightnesses = drawnPaints.map((paint) => computePaintLightness(paint));
  const [darkest, lightest] = [Math.min(...lightnesses), Math.max(...lightnesses)];
  const middle = lightest - darkest > LOFT_MIN_TREND ? (darkest + lightest) / 2 : darkest - 1;
  const checkIsLight = (paint: SurfacePaint): boolean => computePaintLightness(paint) > middle;
  const fitLabelPaint = (isLight: boolean) =>
    fitLoftPaint(
      drawnPaints
        .filter((paint) => checkIsLight(paint) === isLight)
        .map((paint) => ({ ...paint, isUp: true, share: 0 })),
    );
  const [darkPaint, lightPaint] = [fitLabelPaint(false), fitLabelPaint(true)];
  // The loft a polygon of the grid is drawn as, its corners the other way round so its one face looks up
  const createPolygonLoft = (isLight: boolean, polygon: readonly PlanPoint[]): Loft => {
    const [xs, zs] = [polygon.map(([x]) => x), polygon.map(([, z]) => z)];
    const [minX, maxX, minZ, maxZ] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    return {
      ...(isLight ? lightPaint : darkPaint),
      faces: [HEAD_FACE],
      outline: polygon
        .toReversed()
        .map(([x, z]) => [
          roundFitted((x - minX) / (maxX - minX), LOFT_OUTLINE_DECIMALS),
          roundFitted((z - minZ) / (maxZ - minZ), LOFT_OUTLINE_DECIMALS),
        ]),
      rings: [
        [
          roundFitted(height),
          roundFitted(originX + minX * cellWidth),
          roundFitted(originZ + minZ * cellDepth),
          roundFitted(originX + maxX * cellWidth),
          roundFitted(originZ + maxZ * cellDepth),
        ],
      ],
      rotation: [0, 0, 0, 1],
    };
  };
  const getLabel = (column: number, row: number): boolean | undefined => {
    const paint = paints[row * (columnCount + 1) + column];
    return paint && checkIsLight(paint);
  };
  const cells = Array.from({ length: columnCount * rowCount }, (_cell, index) => {
    const [column, row] = [index % columnCount, Math.floor(index / columnCount)];
    const pieces = cutLabelledCell([
      getLabel(column, row),
      getLabel(column + 1, row),
      getLabel(column + 1, row + 1),
      getLabel(column, row + 1),
    ]);
    return { column, pieces, row };
  });
  const wholeLabels = cells.map(({ pieces }) => (pieces.length === 1 ? pieces[0]?.label : undefined));
  return [
    ...mergeLabelledCells(wholeLabels, columnCount).map(({ column, depth, label, row, width }) =>
      createPolygonLoft(label, [
        [column, row],
        [column + width, row],
        [column + width, row + depth],
        [column, row + depth],
      ]),
    ),
    ...cells
      .filter(({ pieces }) => pieces.length > 1)
      .flatMap(({ column, pieces, row }) =>
        pieces.flatMap(({ corners, label }) =>
          label === undefined
            ? []
            : [
                createPolygonLoft(
                  label,
                  corners.map(([x, z]): PlanPoint => [column + x, row + z]),
                ),
              ],
        ),
      ),
  ];
};
