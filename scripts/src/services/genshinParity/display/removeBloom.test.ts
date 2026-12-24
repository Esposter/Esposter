import { computeBloom } from "#src/services/genshinParity/display/computeBloom";
import { removeBloom } from "#src/services/genshinParity/display/removeBloom";
import { BYTE } from "#src/services/shared/constants";
import { toSrgb } from "#src/services/shared/toSrgb";
import { takeOne } from "@esposter/shared";
import { computeWhiteBalance, toneMapGenshin } from "genshin-engine";
import { Color } from "three";
import { describe, expect, test } from "vitest";

describe(removeBloom, () => {
  const width = 24;
  const height = 12;
  const scored = new Uint8Array(width * height).fill(1);
  const whiteBalance = computeWhiteBalance({ temperature: -10, tint: 0 });
  // A grey scene colour a pixel as the screen shows it, through the white balance and the tone curve
  const show = (scene: Float32Array): Buffer =>
    Buffer.from(
      [...scene].flatMap((value) => {
        const { b, g, r } = new Color(value, value, value).applyMatrix3(whiteBalance);
        return toneMapGenshin([r, g, b]).map((channel) => Math.round(toSrgb(channel) * BYTE));
      }),
    );

  test("a frame drawn with its bloom comes back as the scene without it", () => {
    expect.hasAssertions();

    // A bright strip beside a dark face, which the strip's glow lights
    const scene = Float32Array.from({ length: width * height }, (_value, pixel) => (pixel % width < 4 ? 2 : 0.05));
    const bloom = computeBloom({ data: scene, height, width }, scored);
    const bloomed = show(scene.map((value, pixel) => value + takeOne(bloom, pixel)));
    const unbloomed = show(scene);
    const removed = removeBloom(bloomed, { height, width }, scored, whiteBalance);

    expect(Math.max(...bloomed.map((byte, index) => Math.abs(byte - takeOne(unbloomed, index))))).toBeGreaterThan(20);
    expect(Math.max(...removed.map((byte, index) => Math.abs(byte - takeOne(unbloomed, index))))).toBeLessThan(3);
  });
});
