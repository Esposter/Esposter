import { checkIsReadingHeld } from "#src/services/genshinParity/passes/checkIsReadingHeld";
import { computeBloomReading } from "#src/services/genshinParity/passes/computeBloomReading";
import { computeBloomRegion } from "#src/services/genshinParity/passes/computeBloomRegion";
import { BLOOM_REACH_PIXELS, BLOOM_READING_GATE } from "#src/services/genshinParity/passes/constants";
import { BYTE } from "#src/services/shared/constants";
import { describe, expect, test } from "vitest";

// A one-row frame of grey pixels, as the raw red, green and blue bytes a shot is read in
const createRow = (greys: number[]): Buffer => Buffer.from(greys.flatMap((grey) => [grey, grey, grey]));
// The region a one-row reference's light glows on, every pixel of it scored
const getRowRegion = (reference: Buffer): Uint8Array => {
  const width = reference.length / 3;
  return computeBloomRegion(reference, new Uint8Array(width).fill(1), width, 1);
};

describe(computeBloomReading, () => {
  test("bloom closes where it brings the brightest pixels closer", () => {
    expect.hasAssertions();

    const glow = 40;
    const middle = Array.from({ length: BLOOM_REACH_PIXELS - 1 }, () => 0);
    // The reference shows a light at the start with a glow beside it. Its last pixel, one past the reach of the light,
    // Is not read, so the drawn bloom lighting it there must not count
    const reference = createRow([BYTE, glow, ...middle, 0]);
    const unbloomed = createRow([BYTE, 0, ...middle, 0]);
    const bloomed = createRow([BYTE, glow, ...middle, BYTE]);
    const overGlown = createRow([BYTE, BYTE, ...middle, 0]);
    const region = getRowRegion(reference);

    expect(computeBloomReading(reference, bloomed, unbloomed, region)).toBeCloseTo(-0.488315, 6);
    expect(computeBloomReading(reference, overGlown, unbloomed, region)).toBeCloseTo(2.053673, 6);
  });

  test("a bloom that reads no closer reopens its field", () => {
    expect.hasAssertions();

    // The reference shows a light at the start, and the drawn bloom changes nothing, so it reads exactly none. Held
    // Only strictly below its gate, that reading holds none, and the field is re-read
    const reference = createRow([BYTE, 0, 0]);
    const unbloomed = createRow([BYTE, 0, 0]);
    const reading = computeBloomReading(reference, unbloomed, unbloomed, getRowRegion(reference));

    expect(
      checkIsReadingHeld({ gate: BLOOM_READING_GATE, name: "bloom", strict: true, unit: "ΔE", value: reading }),
    ).toBe(false);
  });
});
