import { RadianceLight } from "#src/models/genshinParity/radiance/RadianceLight";
import { createFrames } from "#src/services/genshinParity/radiance/createFrames.test";
import { createRow } from "#src/services/genshinParity/radiance/createRow.test";
import { tallyRadiance } from "#src/services/genshinParity/radiance/tallyRadiance";
import { toRadianceRows } from "#src/services/genshinParity/radiance/toRadianceRows";
import { BYTE } from "#src/services/shared/constants";
import { toSrgb } from "#src/services/shared/toSrgb";
import { toneMapGenshin } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(toRadianceRows, () => {
  test("reads ours over the reference, and each channel's own ratio", () => {
    expect.hasAssertions();

    // Ours is the reference's grey brightened to a white of 200 on the one pixel, so its ratio is above one in every
    // Channel
    const tallies = tallyRadiance(createFrames({ ours: createRow([200, 128]) }));
    const whole = toRadianceRows(tallies).find(({ light }) => light === RadianceLight.All);

    expect(whole?.ratio).toBeGreaterThan(1);
    expect(whole?.channelRatios[0]).toBeCloseTo(whole?.ratio ?? 0, 6);
  });

  test("recovers the radiance a tone-mapped grey was drawn from, to the byte's quantisation", () => {
    expect.hasAssertions();

    // A grey of scene radiance 1 is drawn by the curve at its display value, encoded to a byte, and read back to within
    // One byte, the most the encoding rounds it by
    const [drawn] = toneMapGenshin([1, 1, 1]);
    const byte = Math.round(toSrgb(drawn ?? 0) * BYTE);
    const tallies = tallyRadiance(createFrames({ ours: createRow([byte, byte]), reference: createRow([byte, byte]) }));
    const whole = toRadianceRows(tallies).find(({ light }) => light === RadianceLight.All);

    expect(whole?.referenceMean).toBeCloseTo(1, 1);
    expect(whole?.ratio).toBeCloseTo(1, 6);
  });
});
