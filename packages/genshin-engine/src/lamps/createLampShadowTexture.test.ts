import type { LampCone } from "#src/models/lamps/LampCone";

import { LAMP_CHANNEL_COUNT, LAMP_SHADOW_SIZE, LAMP_TEXEL_COUNT } from "#src/lamps/constants";
import { createLamp } from "#src/lamps/createLamp.test";
import { createLampShadowTexture } from "#src/lamps/createLampShadowTexture";
import { createLampTexture } from "#src/lamps/createLampTexture";
import { LampTexel } from "#src/models/lamps/LampTexel";
import { describe, expect, test } from "vitest";

const createCone = (depth: number, strength: number): LampCone => ({
  direction: [0, -1, 0],
  innerCosine: 1,
  outerCosine: 0,
  shadow: { depths: new Uint8Array(LAMP_SHADOW_SIZE * LAMP_SHADOW_SIZE).fill(depth), strength },
});

describe(createLampShadowTexture, () => {
  test("a lamp names the row its own shadow stands in, and one with none names none", () => {
    expect.hasAssertions();

    const lamps = [createLamp({ cone: createCone(1, 1) }), createLamp(), createLamp({ cone: createCone(2, 0.5) })];
    const lampData = createLampTexture(
      lamps,
      lamps.map(() => 0),
    ).image.data;
    const rows = lamps.map((_lamp, index) =>
      Number(lampData?.[(index * LAMP_TEXEL_COUNT + LampTexel.Shadow) * LAMP_CHANNEL_COUNT + 3]),
    );
    const { data } = createLampShadowTexture(lamps).image;
    const depths = [0, 1].map((row) => Number(data?.[row * LAMP_SHADOW_SIZE * LAMP_SHADOW_SIZE]));

    // The share of its light a shadow lets by stands past the point
    expect(rows).toStrictEqual([0, -1, 1.5]);
    expect(depths).toStrictEqual([1, 2]);
  });
});
