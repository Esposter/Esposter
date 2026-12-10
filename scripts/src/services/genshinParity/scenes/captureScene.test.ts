import { captureScene } from "#src/services/genshinParity/scenes/captureScene";
import { SETTLE_FRAMES } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { takeOne } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/openParityPage"));
vi.mock(import("#src/services/genshinParity/shared/waitForRequestedFrame"));
vi.mock(import("node:fs/promises"));

describe("captureScene", () => {
  const SCREEN = "PropsFixture";
  const PATH = "scene.png";

  test("a capture whose every frame wait is answered is shot", async () => {
    expect.hasAssertions();

    const screenshot = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({
      close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      page: {
        clock: { runFor: vi.fn<() => Promise<void>>().mockResolvedValue(undefined) },
        evaluate: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
        screenshot,
      } as never,
    });
    vi.mocked(waitForRequestedFrame).mockResolvedValue(true);

    await captureScene(SCREEN, PATH);

    expect(waitForRequestedFrame).toHaveBeenCalledTimes(SETTLE_FRAMES);
    expect(screenshot).toHaveBeenCalledTimes(1);
  });

  test("a settle frame moves the held frame clock on before the frame runs", async () => {
    expect.hasAssertions();

    const evaluate = vi.fn<(expression: unknown, ms: number) => Promise<void>>().mockResolvedValue(undefined);
    const runFor = vi.fn<(ms: number) => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({
      close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      page: {
        clock: { runFor },
        evaluate,
        screenshot: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      } as never,
    });
    vi.mocked(waitForRequestedFrame).mockResolvedValue(true);

    await captureScene(SCREEN, PATH);

    expect(openParityPage).toHaveBeenCalledWith(expect.objectContaining({ isFrameClockHeld: true }));
    expect(evaluate).toHaveBeenCalledTimes(SETTLE_FRAMES);
    expect(takeOne(evaluate.mock.invocationCallOrder, 0)).toBeLessThan(takeOne(runFor.mock.invocationCallOrder, 0));
  });

  test("a capture with an expired frame wait fails rather than shoot a frame the scene never drew", async () => {
    expect.hasAssertions();

    const screenshot = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({
      close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      page: {
        clock: { runFor: vi.fn<() => Promise<void>>().mockResolvedValue(undefined) },
        evaluate: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
        screenshot,
      } as never,
    });
    vi.mocked(waitForRequestedFrame).mockResolvedValueOnce(true).mockResolvedValue(false);

    await expect(captureScene(SCREEN, PATH)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: PropsFixture, 29 of 30 frame waits expired before the scene asked for its frame]`,
    );
    expect(screenshot).not.toHaveBeenCalled();
  });
});
