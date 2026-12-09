import { captureScene } from "#src/services/genshinParity/scenes/captureScene";
import { SETTLE_FRAMES } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { describe, expect, test, vi } from "vitest";

vi.mock("#src/services/genshinParity/shared/openParityPage");
vi.mock("#src/services/genshinParity/shared/waitForRequestedFrame");
vi.mock("node:fs/promises");

const SCREEN = "PropsFixture";
const PATH = "scene.png";

describe("captureScene", () => {
  test("a capture whose every frame wait is answered is shot", async () => {
    expect.hasAssertions();

    const screenshot = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({
      close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      page: { clock: { runFor: vi.fn<() => Promise<void>>().mockResolvedValue(undefined) }, screenshot } as never,
    });
    vi.mocked(waitForRequestedFrame).mockResolvedValue(true);

    await captureScene(SCREEN, PATH);

    expect(waitForRequestedFrame).toHaveBeenCalledTimes(SETTLE_FRAMES);
    expect(screenshot).toHaveBeenCalledOnce();
  });

  test("a capture with an expired frame wait fails rather than shoot a frame the scene never drew", async () => {
    expect.hasAssertions();

    const screenshot = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({
      close: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
      page: { clock: { runFor: vi.fn<() => Promise<void>>().mockResolvedValue(undefined) }, screenshot } as never,
    });
    vi.mocked(waitForRequestedFrame).mockResolvedValueOnce(true).mockResolvedValue(false);

    await expect(captureScene(SCREEN, PATH)).rejects.toThrow(SCREEN);
    expect(screenshot).not.toHaveBeenCalled();
  });
});
