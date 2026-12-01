import { RadianceLight } from "#src/models/genshinParity/radiance/RadianceLight";
import { OUTSIDE_PARTS } from "#src/services/genshinParity/radiance/constants";
import { createFrames } from "#src/services/genshinParity/radiance/createFrames.test";
import { createMask } from "#src/services/genshinParity/radiance/createMask.test";
import { createRow } from "#src/services/genshinParity/radiance/createRow.test";
import { tallyRadiance } from "#src/services/genshinParity/radiance/tallyRadiance";
import { BYTE } from "#src/services/shared/constants";
import { describe, expect, test } from "vitest";

describe(tallyRadiance, () => {
  test("sorts each scored pixel into its family's lit or shaded tally and into the whole", () => {
    expect.hasAssertions();

    // The first pixel stands in the family's sun, the second in its shadow, and both are the same grey on both frames
    const tallies = tallyRadiance(createFrames({ shadow: createMask([1, 0]) }));
    const walkway = tallies.filter(({ family }) => family === "Walkway");
    const lit = walkway.find(({ light }) => light === RadianceLight.Lit);
    const shaded = walkway.find(({ light }) => light === RadianceLight.Shaded);
    const whole = walkway.find(({ light }) => light === RadianceLight.All);

    expect(lit?.pixels).toBe(1);
    expect(shaded?.pixels).toBe(1);
    expect(whole?.pixels).toBe(2);
  });

  test("drops a pixel a channel saturates on either frame, and counts it as clipped", () => {
    expect.hasAssertions();

    // The second pixel is white on the reference, where the curve's white hides how bright the radiance is
    const tallies = tallyRadiance(createFrames({ reference: createRow([128, BYTE]) }));
    const whole = tallies.find(({ light }) => light === RadianceLight.All);

    expect(whole?.pixels).toBe(1);
    expect(whole?.clipped).toBe(1);
  });

  test("reads a pixel no part stands at under the outside family, and skips an unscored pixel", () => {
    expect.hasAssertions();

    const tallies = tallyRadiance(createFrames({ family: createMask([-1, 0]), scored: new Uint8Array([1, 0]) }));
    const outside = tallies.find(({ family }) => family === OUTSIDE_PARTS);
    const walkway = tallies.find(({ family }) => family === "Walkway");

    expect(outside?.pixels).toBe(1);
    expect(walkway).toBeUndefined();
  });
});
