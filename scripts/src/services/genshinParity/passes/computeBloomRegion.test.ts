import { computeBloomRegion } from "#src/services/genshinParity/passes/computeBloomRegion";
import { BYTE } from "#src/services/shared/constants";
import { describe, expect, test } from "vitest";

describe(computeBloomRegion, () => {
  test("an interface's white outside the scored region is no light of the scene's", () => {
    expect.hasAssertions();

    // A blue light in the scene, and beside it a white button the scored region leaves out
    const reference = Buffer.from([0, 0, BYTE, 0, 0, 0, BYTE, BYTE, BYTE]);

    expect([...computeBloomRegion(reference, Uint8Array.of(1, 1, 0), 3, 1)]).toStrictEqual([1, 1, 0]);
    expect([...computeBloomRegion(reference, Uint8Array.of(0, 1, 0), 3, 1)]).toStrictEqual([0, 0, 0]);
  });
});
