import type { SceneClock, SceneFrameCallback } from "vue-threejs-headless";

import { useWriteOnChange } from "#src/composables/useWriteOnChange";
import { takeOne } from "@esposter/shared";
import { beforeEach, describe, expect, test, vi } from "vitest";

// The frame callbacks the piece registers, kept by the frame registry's seam so a test runs them by hand
const frames = vi.hoisted(() => [] as SceneFrameCallback[]);

vi.mock(import("vue-threejs-headless"), () => ({
  useSceneFrame: (callback: SceneFrameCallback) => {
    frames.push(callback);
  },
}));

describe(useWriteOnChange, () => {
  const clock: SceneClock = { delta: 0, elapsed: 0 };

  beforeEach(() => {
    frames.length = 0;
  });

  test("writes on the first frame, and not again while its inputs keep their identities", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const input = {};
    const inputs: unknown[] = [undefined];
    useWriteOnChange(
      inputs,
      () => {
        inputs[0] = input;
        return true;
      },
      write,
    );
    const frame = takeOne(frames, 0);

    frame(clock);
    frame(clock);

    expect(write).toHaveBeenCalledExactlyOnceWith();
  });

  test("writes again when any one input changes, and not while they all keep their identities", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const first = {};
    let second = {};
    const inputs: unknown[] = [undefined, undefined];
    useWriteOnChange(
      inputs,
      () => {
        inputs[0] = first;
        inputs[1] = second;
        return true;
      },
      write,
    );
    const frame = takeOne(frames, 0);

    frame(clock);
    frame(clock);
    second = {};
    frame(clock);
    frame(clock);

    expect(write).toHaveBeenCalledTimes(2);
  });

  test("writes on every frame its reader gives no inputs, and again on the first frame it gives them", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const input = {};
    const inputs: unknown[] = [undefined];
    let isGiven = true;
    useWriteOnChange(
      inputs,
      () => {
        if (!isGiven) return false;

        inputs[0] = input;
        return true;
      },
      write,
    );
    const frame = takeOne(frames, 0);

    frame(clock);
    isGiven = false;
    frame(clock);
    frame(clock);
    isGiven = true;
    frame(clock);
    frame(clock);

    expect(write).toHaveBeenCalledTimes(4);
  });
});
