import type { GroundPiece } from "#src/models/genshinAssets/fit/GroundPiece";
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { GroundSource } from "#src/models/genshinAssets/fit/GroundSource";

import { ORIGIN } from "#src/services/genshinAssets/fit/constants";
import { fitGroundPiece } from "#src/services/genshinAssets/fit/fitGroundPiece";
import { fitGroundPieces } from "#src/services/genshinAssets/fit/fitGroundPieces";
import { GROUND_GATE_SAMPLES } from "#src/services/genshinAssets/shared/constants";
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

  test("a joined group its region's composition refused is not published beside the pieces that replace it", async () => {
    expect.hasAssertions();

    const piece = { centre: { x: 0, z: 0 }, checkIsInside: () => true, half: 240, key: "a" };
    // Quarter 3 reads under the gate's minimum, so it joins a neighbour, and every group holds alone
    const fitPiece = ({ key }: GroundPiece): Promise<GroundPieceFit> => {
      const isHeld = key !== piece.key && key !== "a/3";
      return Promise.resolve({
        build: { notes: [], objects: isHeld ? { [key]: {} } : {} },
        isHeld,
        key,
        sampleCount: key === "a/3" ? GROUND_GATE_SAMPLES - 1 : GROUND_GATE_SAMPLES,
      });
    };
    const first = await fitGroundPieces(piece, fitPiece);
    const refused = await fitGroundPieces(piece, fitPiece, new Set(["a/1-3"]));

    expect(first.held.map(({ key }) => key)).toStrictEqual(["a/0", "a/1-3", "a/2"]);
    expect(refused.held.map(({ key }) => key)).toStrictEqual(["a/0", "a/1", "a/2-3"]);
    expect(Object.keys(refused.build.objects)).toStrictEqual(["a/0", "a/1", "a/2-3"]);
  });
});
