import { captureScene } from "#src/services/genshinParity/scenes/captureScene";
import { SCENE_DRAWN_FRAMES, SCENE_PAD_MAX_STEPS } from "#src/services/genshinParity/scenes/constants";
import { PARITY_CLOCK_STEP_MS, PARITY_FRAME_MS, SETTLE_FRAMES } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { takeOne } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/openParityPage"));
vi.mock(import("#src/services/genshinParity/shared/waitForRequestedFrame"));
vi.mock(import("node:fs/promises"));

// A page whose scene has drawn `drawn` frames when the capture starts, and draws `perStep` more on each clock step. Its
// Frame count is read by a call that names no step, and a held step names the milliseconds it moves the clock on by
const mockScenePage = ({ drawn, perStep }: { drawn: number; perStep: number }) => {
  let drawnFrames = drawn;
  const evaluate = vi
    .fn<(expression: unknown, ms?: number) => Promise<number | undefined>>()
    .mockImplementation((_expression, ms) => Promise.resolve(ms === undefined ? drawnFrames : undefined));
  const runFor = vi.fn<(ms: number) => Promise<void>>().mockImplementation(() => {
    drawnFrames += perStep;
    return Promise.resolve();
  });
  const screenshot = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  vi.mocked(openParityPage).mockResolvedValue({
    close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    page: { clock: { runFor }, evaluate, screenshot } as never,
  });
  vi.mocked(waitForRequestedFrame).mockResolvedValue(true);
  return { evaluate, runFor, screenshot };
};

describe("captureScene", () => {
  const SCREEN = "a";
  const PATH = "a.png";

  test("a capture whose scene has drawn its frames, and whose every frame wait is answered, is shot", async () => {
    expect.hasAssertions();

    const { runFor, screenshot } = mockScenePage({ drawn: SCENE_DRAWN_FRAMES, perStep: 1 });

    await captureScene(SCREEN, PATH);

    expect(waitForRequestedFrame).toHaveBeenCalledTimes(SETTLE_FRAMES);
    expect(runFor).toHaveBeenCalledTimes(SETTLE_FRAMES);
    expect(screenshot).toHaveBeenCalledTimes(1);
  });

  test("a settle frame moves the held frame clock on before the frame runs", async () => {
    expect.hasAssertions();

    const { evaluate, runFor } = mockScenePage({ drawn: SCENE_DRAWN_FRAMES, perStep: 1 });

    await captureScene(SCREEN, PATH);

    expect(takeOne(vi.mocked(openParityPage).mock.calls, 0)[0].isFrameClockHeld).toBe(true);
    expect(evaluate.mock.calls.filter(([, ms]) => ms === PARITY_FRAME_MS)).toHaveLength(SETTLE_FRAMES);

    const heldStep = evaluate.mock.calls.findIndex(([, ms]) => ms === PARITY_FRAME_MS);

    expect(takeOne(evaluate.mock.invocationCallOrder, heldStep)).toBeLessThan(
      takeOne(runFor.mock.invocationCallOrder, 0),
    );
  });

  test("a capture pads the clock with one-frame steps, which hold the frame clock, until the scene has drawn its frames", async () => {
    expect.hasAssertions();

    const { runFor, screenshot } = mockScenePage({ drawn: 0, perStep: 1 });

    await captureScene(SCREEN, PATH);

    expect(runFor).toHaveBeenCalledTimes(SCENE_DRAWN_FRAMES + SETTLE_FRAMES);
    expect(runFor.mock.calls.every(([ms]) => ms === PARITY_CLOCK_STEP_MS)).toBe(true);
    expect(screenshot).toHaveBeenCalledTimes(1);
  });

  test("a capture whose scene draws no frames is refused rather than padded without end", async () => {
    expect.hasAssertions();

    const { screenshot } = mockScenePage({ drawn: 0, perStep: 0 });

    await expect(captureScene(SCREEN, PATH)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, drew no ${SCENE_DRAWN_FRAMES} frames within ${SCENE_PAD_MAX_STEPS} steps]`,
    );
    expect(screenshot).not.toHaveBeenCalled();
  });

  test("a capture with an expired frame wait fails rather than shoot a frame the scene never drew", async () => {
    expect.hasAssertions();

    const { screenshot } = mockScenePage({ drawn: SCENE_DRAWN_FRAMES, perStep: 1 });
    vi.mocked(waitForRequestedFrame).mockResolvedValueOnce(true).mockResolvedValue(false);

    await expect(captureScene(SCREEN, PATH)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, 29 of 30 frame waits expired before the scene asked for its frame]`,
    );
    expect(screenshot).not.toHaveBeenCalled();
  });
});
