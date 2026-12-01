import { RadianceLight } from "#src/models/genshinParity/radiance/RadianceLight";
import { createFrames } from "#src/services/genshinParity/radiance/createFrames.test";
import { mergeRadianceTallies } from "#src/services/genshinParity/radiance/mergeRadianceTallies";
import { tallyRadiance } from "#src/services/genshinParity/radiance/tallyRadiance";
import { describe, expect, test } from "vitest";

describe(mergeRadianceTallies, () => {
  test("pools the references' counts and sums family by family", () => {
    expect.hasAssertions();

    const one = tallyRadiance(createFrames({}));
    const pooled = mergeRadianceTallies([one, one]);
    const whole = pooled.find(({ light }) => light === RadianceLight.All);

    expect(whole?.pixels).toBe(4);
    expect(whole?.ours[0]).toBeCloseTo(2 * (one.find(({ light }) => light === RadianceLight.All)?.ours[0] ?? 0));
  });
});
