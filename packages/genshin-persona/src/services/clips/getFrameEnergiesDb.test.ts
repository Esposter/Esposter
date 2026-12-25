import { getFrameEnergiesDb } from "#src/services/clips/getFrameEnergiesDb";
import { HOP_SECONDS, VOICE_SAMPLE_RATE } from "#src/services/constants";
import { describe, expect, test } from "vitest";

describe(getFrameEnergiesDb, () => {
  const toneSeconds = 0.5;
  const toneSamples = toneSeconds * VOICE_SAMPLE_RATE;
  const tone = Float32Array.from({ length: toneSamples * 2 }, (_value, index) => (index < toneSamples ? 1 : 0));

  test("reads one energy per hop, loud over the tone and floored over the silence after it", () => {
    expect.hasAssertions();

    const energiesDb = getFrameEnergiesDb({ sampleRate: VOICE_SAMPLE_RATE, samples: tone });
    const silentFrames = energiesDb.slice(Math.ceil(toneSeconds / HOP_SECONDS));

    expect(energiesDb[0]).toBeCloseTo(0);
    expect(silentFrames.every((energyDb) => energyDb < 0)).toBe(true);
    expect(silentFrames.length).toBeGreaterThan(0);
  });
});
