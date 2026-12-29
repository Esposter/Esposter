import { LAMP_CHANNEL_COUNT, LAMP_TEXEL_COUNT } from "#src/lamps/constants";
import { createLamp } from "#src/lamps/createLamp.test";
import { createLampTexture } from "#src/lamps/createLampTexture";
import { writeLampLights } from "#src/lamps/writeLampLights";
import { LampTexel } from "#src/models/lamps/LampTexel";
import { describe, expect, test } from "vitest";

describe(writeLampLights, () => {
  test("a lamp's light is its colour at its hour and its distance from the eye", () => {
    expect.hasAssertions();

    // Half as strong at the first minute, and again with the eye a metre away
    const keys = [
      { at: 0, strength: 1 },
      { at: 2, strength: 0 },
    ];
    const lamps = [createLamp(), createLamp({ color: [4, 8, 12], distances: keys, hours: keys })];
    const texture = createLampTexture(lamps, [0, 0]);
    writeLampLights(texture, lamps, 1, { x: 1, y: 0, z: 0 });
    const readLight = (lamp: number): number[] => {
      const texel = (lamp * LAMP_TEXEL_COUNT + LampTexel.Light) * LAMP_CHANNEL_COUNT;
      return Array.from(texture.image.data?.slice(texel, texel + 3) ?? [], Number);
    };

    expect(readLight(0)).toStrictEqual([1, 1, 1]);
    expect(readLight(1)).toStrictEqual([1, 2, 3]);
  });
});
