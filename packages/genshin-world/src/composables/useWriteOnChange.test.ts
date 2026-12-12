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
    useWriteOnChange([() => input], write);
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
    useWriteOnChange([() => first, () => second], write);
    const frame = takeOne(frames, 0);

    frame(clock);
    frame(clock);
    second = {};
    frame(clock);
    frame(clock);

    expect(write).toHaveBeenCalledTimes(2);
  });

  test("writes on every frame it is not given its inputs, and again on the first frame it is", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const input = {};
    let isGiven = true;
    useWriteOnChange([() => input], write, { checkIsGiven: () => isGiven });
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
