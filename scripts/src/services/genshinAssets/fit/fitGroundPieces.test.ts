import type { GroundPiece } from "#src/models/genshinAssets/fit/GroundPiece";
import type { GroundSource } from "#src/models/genshinAssets/fit/GroundSource";

import { ORIGIN } from "#src/services/genshinAssets/fit/constants";
import { fitGroundPiece } from "#src/services/genshinAssets/fit/fitGroundPiece";
import { fitGroundPieces } from "#src/services/genshinAssets/fit/fitGroundPieces";
import { describe, expect, test } from "vitest";

describe(fitGroundPieces, () => {
  test("a piece its region's composition refused is split into its quarters, though it holds alone", async () => {
    expect.hasAssertions();

    // A half side of 240 metres leaves each quarter past the gate's minimum of samples on the fit's six metre grid
    const piece = { centre: { x: 0, z: 0 }, checkIsInside: () => true, half: 240, key: "a" };
    const source: GroundSource = {
      getGameHeight: () => 0,
      landmarks: [],
      origin: ORIGIN,
      readCityAreas: () => Promise.resolve([]),
    };
    const fitPiece = (groundPiece: GroundPiece) => fitGroundPiece(groundPiece, source);
    const whole = await fitGroundPieces(piece, fitPiece);
    const split = await fitGroundPieces(piece, fitPiece, new Set([piece.key]));

    expect(whole.held.map(({ key }) => key)).toStrictEqual(["a"]);
    expect(split.held.map(({ key }) => key)).toStrictEqual(["a/0", "a/1", "a/2", "a/3"]);
    expect(Object.keys(split.build.objects)).toStrictEqual(["a/0", "a/1", "a/2", "a/3"]);
  });
});
