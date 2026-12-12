import { useWriteOnChange } from "#src/composables/useWriteOnChange";
import { takeOne } from "@esposter/shared";
import { beforeEach, describe, expect, test, vi } from "vitest";

// The frame callbacks the piece registers, kept by the frame registry's seam so a test runs them by hand
const frames = vi.hoisted(() => [] as (() => void)[]);

vi.mock(import("vue-threejs-headless"), () => ({
  useSceneFrame: (callback: () => void) => {
    frames.push(callback);
  },
}));

describe(useWriteOnChange, () => {
  beforeEach(() => {
    frames.length = 0;
  });

  test("writes on the first frame, and not again while its inputs keep their identities", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const input = {};
    useWriteOnChange(() => [input], write);
    const frame = takeOne(frames, 0);

    frame();
    frame();

    expect(write).toHaveBeenCalledExactlyOnceWith();
  });

  test("writes again when an input changes, and not when only the array holding the inputs is new", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    let inputs: readonly unknown[] = [{}];
    useWriteOnChange(() => inputs, write);
    const frame = takeOne(frames, 0);

    frame();
    inputs = [{}];
    frame();
    inputs = [...inputs];
    frame();

    expect(write).toHaveBeenCalledTimes(2);
  });

  test("writes on every frame its inputs are undefined, and again on the first frame they are given", () => {
    expect.hasAssertions();

    const write = vi.fn<() => void>();
    const input = {};
    let inputs: readonly unknown[] | undefined = [input];
    useWriteOnChange(() => inputs, write);
    const frame = takeOne(frames, 0);

    frame();
    inputs = undefined;
    frame();
    frame();
    inputs = [input];
    frame();
    frame();

    expect(write).toHaveBeenCalledTimes(4);
  });
});
