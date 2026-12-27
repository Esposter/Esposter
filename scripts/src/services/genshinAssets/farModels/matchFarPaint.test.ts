import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";

import { matchFarPaint } from "#src/services/genshinAssets/farModels/matchFarPaint";
import { describe, expect, test } from "vitest";

describe(matchFarPaint, () => {
  // Two triangles of a floor, which share an edge
  const vertices: Vector[] = [
    [0, 0, 0],
    [0, 0, 1],
    [1, 0, 0],
    [1, 0, 1],
  ];
  const faces: Vector[] = [
    [0, 1, 2],
    [1, 3, 2],
  ];
  const places = [{ position: [1, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }] satisfies Parameters<
    typeof matchFarPaint
  >[1];
  const white: SurfacePaint = { colour: [1, 1, 1], glow: [0, 0, 0] };
  const farColour: Vector = [0, 0, 1];

  test("compares each tile of a part at the points it alone shows, where a copy of the part stands", () => {
    expect.hasAssertions();

    const readPoints: Vector[] = [];
    const matches = matchFarPaint(
      { faces, readFacePaint: (face) => ({ ...white, tile: ["a", "b"][face] }), vertices },
      places,
      (point) => {
        readPoints.push([point[0], point[1], point[2]]);
        return farColour;
      },
    );

    expect(matches).toStrictEqual({ a: [{ colour: [1, 1, 1], farColour }], b: [{ colour: [1, 1, 1], farColour }] });
    expect(readPoints).toStrictEqual([
      [1, 0, 0],
      [2, 0, 1],
    ]);
  });

  test("compares nothing under snow, nor where no far model stands", () => {
    expect.hasAssertions();

    expect(matchFarPaint({ faces, readFacePaint: () => white, vertices }, places, () => farColour)).toStrictEqual({});
    expect(
      matchFarPaint({ faces, readFacePaint: () => ({ ...white, tile: "a" }), vertices }, places, () => undefined),
    ).toStrictEqual({});
  });
});
