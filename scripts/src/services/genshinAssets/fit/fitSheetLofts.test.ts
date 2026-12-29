import type { Vector } from "#src/models/shared/Vector";

import { computeMeshArea } from "#src/services/genshinAssets/fit/computeMeshArea";
import { fitSheetLofts } from "#src/services/genshinAssets/fit/fitSheetLofts";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import { LOFT_SHEET_CELL } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test } from "vitest";

describe(fitSheetLofts, () => {
  // A square sheet four cells wide, as two triangles whose own first weight falls from one side to the other
  const SIZE = LOFT_SHEET_CELL * 4;
  const vertices: Vector[] = [
    [0, 1, 0],
    [SIZE, 1, 0],
    [SIZE, 1, SIZE],
    [0, 1, SIZE],
  ];
  const faces: Vector[] = [
    [0, 2, 1],
    [0, 3, 2],
  ];
  const ICE: Vector = [0, 0, 0];
  const SNOW: Vector = [1, 1, 1];

  test("lays one loft over a sheet of one paint, looking up at the sheet's height", () => {
    expect.hasAssertions();

    const lofts = fitSheetLofts({ faces, readFacePaint: () => ({ colour: SNOW, glow: ICE }), vertices });
    const mesh = toLoftMesh(lofts);

    expect(lofts).toHaveLength(1);
    expect(lofts[0]?.color).toBe(0xffffff);
    expect(computeMeshArea(mesh)).toBeCloseTo(SIZE ** 2);
    expect(mesh.vertices.map(([, height]) => height)).toStrictEqual([1, 1, 1, 1]);
  });

  test("draws a sheet's two paints apart, and leaves no gap between them", () => {
    expect.hasAssertions();

    // Snow on the first triangle's far side from the diagonal, and ice over the rest
    const lofts = fitSheetLofts({
      faces,
      readFacePaint: (face, weights) => ({ colour: face === 0 && weights[2] > 1 / 3 ? SNOW : ICE, glow: ICE }),
      vertices,
    });

    expect(new Set(lofts.map(({ color }) => color))).toStrictEqual(new Set([0x000000, 0xffffff]));
    expect(computeMeshArea(toLoftMesh(lofts))).toBeCloseTo(SIZE ** 2);
  });

  test("ends where its mesh does", () => {
    expect.hasAssertions();

    const lofts = fitSheetLofts({
      faces: faces.slice(1),
      readFacePaint: () => ({ colour: SNOW, glow: ICE }),
      vertices,
    });

    // Half the square, and half a cell more along the diagonal, whose corners the grid takes whole
    expect(computeMeshArea(toLoftMesh(lofts))).toBeCloseTo(
      SIZE ** 2 / 2 + (SIZE * LOFT_SHEET_CELL) / 2 - LOFT_SHEET_CELL ** 2 / 2,
      -2,
    );
  });
});
