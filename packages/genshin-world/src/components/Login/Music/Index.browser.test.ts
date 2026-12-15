import { renderMusicSegment } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe("Login music", () => {
  test("an instant attack starts at full level anywhere on the audio clock", async () => {
    expect.hasAssertions();

    const rate = 48_000;
    const starts = [0, 1.138, 2.753];
    const voice = {
      instrument: {
        attack: 0,
        decay: 0.425,
        harmonics: [1],
        level: 1,
        noiseBands: [],
        recordingLevel: 1,
        recordings: [
          {
            file: "missing",
            gain: 0,
            highKey: 72,
            highVelocity: 127,
            keyCenter: 69,
            lowKey: 60,
            lowVelocity: 1,
            tune: 0,
          },
        ],
        release: 0.01,
        sustain: 0.01,
        tuning: 0,
      },
      notes: starts.map((start) => ({ duration: 0.1, pitch: 69, start, velocity: 1 })),
    };
    const buffer = await renderMusicSegment(
      { isLooping: false, order: [0], segments: [{ duration: 3, expression: [], voices: [voice], volume: 0 }] },
      0,
      rate,
      new Map(),
    );
    const samples = buffer.getChannelData(0);
    for (const start of starts) {
      const frame = Math.round(start * rate);
      expect(Math.max(...samples.subarray(frame, frame + rate / 100))).toBeGreaterThan(0.98);
    }
  });
});
