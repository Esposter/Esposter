import { MUSIC_SCHEDULE_INTERVAL_MS } from "#src/audio/constants";
import { createMusicPlayer } from "#src/audio/createMusicPlayer";
import { scheduleMusicNote } from "#src/audio/scheduleMusicNote";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/audio/scheduleMusicNote"), () => ({ scheduleMusicNote: vi.fn<typeof scheduleMusicNote>() }));

// A gain node stand-in whose connect and disconnect report each node to the test that made it
const createGainNodeStub = (onConnect: (node: object) => unknown, onDisconnect: (node: object) => unknown) =>
  class {
    gain = { setValueAtTime: vi.fn<AudioParam["setValueAtTime"]>() };
    connect() {
      onConnect(this);
      return this;
    }
    disconnect() {
      onDisconnect(this);
    }
  };

describe(createMusicPlayer, () => {
  const instrument = {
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
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  test("restarting replaces the scheduled output and stopping clears every timer", () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    const connected: object[] = [];
    const disconnected: object[] = [];
    vi.stubGlobal(
      "GainNode",
      createGainNodeStub(
        (node) => connected.push(node),
        (node) => disconnected.push(node),
      ),
    );
    const context = { currentTime: 0 } as AudioContext;
    const player = createMusicPlayer(context, { isLooping: false, order: [], segments: [] }, new Map());

    player.start();
    player.start();

    expect(vi.getTimerCount()).toBe(1);

    player.stop();
    player.start();
    player.stop();

    expect(vi.getTimerCount()).toBe(0);
    expect(new Set(connected).size).toBe(3);
    expect(disconnected).toStrictEqual(connected);
  });

  test("a stalled timer skips missed attacks and resumes on the playlist clock", () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    vi.stubGlobal(
      "GainNode",
      createGainNodeStub(
        () => undefined,
        () => undefined,
      ),
    );
    const clock = { createPeriodicWave: () => ({}), currentTime: 10 };
    const voice = { instrument: { ...instrument }, notes: [{ duration: 0.25, pitch: 60, start: 0, velocity: 1 }] };
    const player = createMusicPlayer(
      clock as unknown as AudioContext,
      { isLooping: true, order: [0], segments: [{ duration: 1, expression: [], voices: [voice], volume: 0 }] },
      new Map(),
    );
    player.start();
    clock.currentTime += 4.5;
    vi.advanceTimersByTime(MUSIC_SCHEDULE_INTERVAL_MS);
    player.stop();

    expect(vi.mocked(scheduleMusicNote).mock.calls.map((call) => call[6])).toStrictEqual([10, 11, 15, 16]);
  });

  test("preparing a second instrument takes no time from either opening note", () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    vi.stubGlobal(
      "GainNode",
      createGainNodeStub(
        () => undefined,
        () => undefined,
      ),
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
      instrument: { ...instrument },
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
