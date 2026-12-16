import LoginMusic from "#src/components/Login/Music/Index.vue";
import { LOGIN_DOOR_FORMING_LEAD_MS } from "#src/services/login/constants";
import { renderMusicSegment } from "genshin-engine";
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { userEvent } from "vitest/browser";

describe("login music", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test.each([true, false])("an expired formation stays silent and releases its context, unlock %s", async (unlock) => {
    expect.hasAssertions();

    const context = new AudioContext();
    await context.suspend();
    vi.stubGlobal("AudioContext", new Proxy(AudioContext, { construct: () => context }));
    const start = vi.spyOn(AudioBufferSourceNode.prototype, "start");
    // Typed from the component, so the rerender below may name a prop the first render leaves out
    const props: InstanceType<typeof LoginMusic>["$props"] = {
      gameDataBaseUrl: "",
      isDoorOpened: false,
      music: { isLooping: false, order: [], segments: [] },
      sounds: { door: { frameSeconds: 0.025, leftLevels: [], rightLevels: [], sharedLevels: [] } },
    };
    // Every state the context reaches, and the signals the test waits on rather than polls for. A
    // `statechange` that reports the state the context already holds, such as the one queued by a
    // `suspend()` of a suspended context, is no change and is not recorded
    const states: AudioContextState[] = [];
    let state = context.state;
    const closed = new Promise<void>((resolve) => {
      context.addEventListener("statechange", () => {
        if (context.state === state) return;
        state = context.state;
        states.push(state);
        if (state === "closed") resolve();
      });
    });
    const screen = await render(LoginMusic, { props });
    await screen.rerender({ doorFormingLeftMs: unlock ? 0 : LOGIN_DOOR_FORMING_LEAD_MS });
    if (unlock) {
      const running = new Promise<void>((resolve) => {
        context.addEventListener("statechange", () => {
          if (context.state === "running") resolve();
        });
      });
      await userEvent.keyboard("{Enter}");
      await running;
    }
    await screen.unmount();
    await closed;

    expect(start).not.toHaveBeenCalled();
    expect(states).toStrictEqual(unlock ? ["running", "closed"] : ["closed"]);
  });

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
