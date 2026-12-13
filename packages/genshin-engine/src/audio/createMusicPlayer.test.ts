import { createMusicPlayer } from "#src/audio/createMusicPlayer";
import { scheduleMusicNote } from "#src/audio/scheduleMusicNote";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock("#src/audio/scheduleMusicNote", () => ({ scheduleMusicNote: vi.fn() }));

describe(createMusicPlayer, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  test("preparing a second instrument takes no time from either opening note", () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    vi.stubGlobal(
      "GainNode",
      class {
        gain = { setValueAtTime: vi.fn() };
        connect() {
          return this;
        }
        disconnect() {}
      },
    );
    let clock = 0;
    const context = {
      createPeriodicWave: () => {
        clock += 1;
        return {};
      },
      get currentTime() {
        return clock;
      },
    } as unknown as AudioContext;
    const voices = [0, 1].map((pitch) => ({
      instrument: {
        attack: 0,
        decay: 1,
        harmonics: [1],
        level: 1,
        noiseBands: [],
        recordingLevel: 0,
        recordings: [],
        release: 1,
        sustain: 1,
        tuning: 0,
      },
      notes: [{ duration: 1, pitch, start: 0, velocity: 1 }],
    }));
    const player = createMusicPlayer(
      context,
      { isLooping: false, order: [0], segments: [{ duration: 1, expression: [], voices, volume: 0 }] },
      new Map(),
    );

    player.start();
    player.stop();

    expect(vi.mocked(scheduleMusicNote).mock.calls.map((call) => call[6])).toStrictEqual([clock, clock]);
  });
});
