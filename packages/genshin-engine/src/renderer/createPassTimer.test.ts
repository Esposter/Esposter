import { MAX_TIMED_PASSES } from "#src/renderer/constants";
import { createPassTimer } from "#src/renderer/createPassTimer";
import { describe, expect, test, vi } from "vitest";

const setup = (isWebGPUBackend = true) => {
  const backend = {
    beginCompute: vi.fn<() => void>(),
    beginRender: vi.fn<() => void>(),
    beginTimer: () => ({}),
    endTimer: vi
      .fn<() => Promise<{ delta: number; end: null | number; start: null | number } | null>>()
      .mockResolvedValue({ delta: 1, end: 2, start: 1 }),
    isWebGPUBackend,
  };
  const info = { frame: 1 };
  const draw = backend.beginRender;
  const timer = createPassTimer({ backend, info } as never);
  return { backend, draw, info, timer };
};

describe(createPassTimer, () => {
  test("rejects a partial frame and measures the next frame independently", async () => {
    expect.hasAssertions();

    const { backend, info, timer } = setup();
    backend.endTimer.mockResolvedValueOnce(null);
    backend.beginCompute();
    backend.beginRender();

    await expect(timer.read()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[RangeError: Missing GPU timestamp for pass in frame 1]`,
    );

    info.frame++;
    backend.beginRender();

    await expect(timer.read()).resolves.toStrictEqual({ pass: 1 });
  });

  test("distinguishes an empty WebGPU query from a measured zero", async () => {
    expect.hasAssertions();

    const { backend, timer } = setup();
    backend.endTimer.mockResolvedValueOnce({ delta: 0, end: null, start: null });
    backend.beginRender();

    await expect(timer.read()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[RangeError: Missing GPU timestamp for pass in frame 1]`,
    );

    backend.endTimer.mockResolvedValueOnce({ delta: 0, end: 1, start: 1 });
    backend.beginRender();

    await expect(timer.read()).resolves.toStrictEqual({ pass: 0 });
  });

  test("accepts duration alone on WebGL", async () => {
    expect.hasAssertions();

    const { backend, timer } = setup(false);
    backend.endTimer.mockResolvedValueOnce({ delta: 2, end: null, start: null });
    backend.beginRender();

    await expect(timer.read()).resolves.toStrictEqual({ pass: 2 });
  });

  test("reports overflow after drawing every pass and resumes on the next read", async () => {
    expect.hasAssertions();

    const { backend, draw, timer } = setup();
    for (let index = 0; index <= MAX_TIMED_PASSES; index++) backend.beginRender();

    expect(draw).toHaveBeenCalledTimes(MAX_TIMED_PASSES + 1);
    await expect(timer.read()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[RangeError: GPU pass timing buffer overflow]`,
    );

    backend.beginRender();

    await expect(timer.read()).resolves.toStrictEqual({ pass: 1 });
  });
});
