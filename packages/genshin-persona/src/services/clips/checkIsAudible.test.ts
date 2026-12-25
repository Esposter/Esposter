import { checkIsAudible } from "#src/services/clips/checkIsAudible";
import { createVoiceClip } from "#src/services/clips/createVoiceClip.test";
import { getFrameEnergiesDb } from "#src/services/clips/getFrameEnergiesDb";
import { VOICE_SAMPLE_RATE } from "#src/services/constants";
import { describe, expect, test } from "vitest";

const getEnergiesDb = (getSample: (index: number) => number) => getFrameEnergiesDb(createVoiceClip(getSample));

describe(checkIsAudible, () => {
  // A tenth of a second, half of it for the burst
  test.each([
    {
      energiesDb: getEnergiesDb((index) => (index < VOICE_SAMPLE_RATE / 20 ? 1 : 0)),
      expected: true,
      name: "a burst with a pause after it",
    },
    // Speech that runs on with no pause deep enough for a sentence's check is still audible
    { energiesDb: getEnergiesDb(() => 1), expected: true, name: "a full-scale constant with no pause" },
    { energiesDb: getEnergiesDb(() => 0.001), expected: false, name: "a constant near-silence" },
  ])("$name", ({ energiesDb, expected }) => {
    expect.hasAssertions();

    expect(checkIsAudible(energiesDb)).toBe(expected);
  });
});
