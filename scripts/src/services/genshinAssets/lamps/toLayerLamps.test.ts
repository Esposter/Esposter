import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";
import { LAMP_EDGES_SCRIPT_ID } from "#src/services/genshinAssets/lamps/constants";
import { toLayerLamps } from "#src/services/genshinAssets/lamps/toLayerLamps";
import { writeLayer } from "#src/services/genshinAssets/lamps/writeLayer.test";
import { writeScript } from "#src/services/genshinAssets/lamps/writeScript.test";
import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { Vector3 } from "three";
import { describe, expect, test } from "vitest";

// The shadow of a lamp as what it was asked for
const bakeShadow = ({ near, reach }: { near: number; reach: number }) => new Uint8Array([near, reach]);

describe(toLayerLamps, () => {
  const layerName = "Layer_SmallLight_PCMidAbove_";
  const origin = new Vector3();

  test("a light stands where its layer hangs it, in its own colour, cone, shadow and edges", () => {
    expect.hasAssertions();

    // The plane faces ahead, and lets all of the light past a metre before the lamp
    const edges = writeScript(2, LAMP_EDGES_SCRIPT_ID, writeWords(0, 1, ...[0, 0, 1, 2].map((float) => ({ float }))));

    expect(toLayerLamps(writeLayer(layerName, true, [edges]), origin, bakeShadow)).toStrictEqual([
      {
        color: [0.4281, 0, 0],
        cone: {
          direction: [0, 0, -1],
          innerCosine: 1,
          outerCosine: roundRotation(Math.SQRT1_2),
          shadow: { depths: new Uint8Array([1, 10]), strength: 0.5 },
        },
        edges: [{ offset: 2, x: 0, y: 0, z: -1 }],
        position: [10, 1, 0],
        reach: 10,
        shine: 1,
        softness: 0,
        wrap: 0.5,
      },
    ]);
  });

  test("a light switched off, and a layer of a festival's or a low setting's, give no lamp", () => {
    expect.hasAssertions();

    expect(toLayerLamps(writeLayer(layerName, false), origin, bakeShadow)).toStrictEqual([]);
    expect(toLayerLamps(writeLayer("Layer_Festival_SmallLight_PCMidAbove_", true), origin, bakeShadow)).toStrictEqual(
      [],
    );
    expect(toLayerLamps(writeLayer("Layer_SmallLight_PCLowBelow_", true), origin, bakeShadow)).toStrictEqual([]);
  });
});
