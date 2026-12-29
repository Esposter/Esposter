import type { LoadBench } from "genshin-world/parity/models/LoadBench";
import type { Page } from "playwright";

import { loadScreen } from "#src/services/genshinParity/page/loadScreen";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/openParityPage"), () => ({
  openParityPage: vi.fn<typeof openParityPage>(),
}));

describe(loadScreen, () => {
  const BENCH = {
    gameDataBytes: 1,
    gameDataRequests: 2,
    geometries: 3,
    kindCounts: {},
    longestFrameMs: 0,
    longFrameMs: 0,
    measures: [],
    programs: 4,
    requests: 5,
    textures: 6,
    totalBytes: 7,
  } satisfies LoadBench;

  test("opens the screen's page at its size with its frame rate capped, and reads back the reading it took at ready", async () => {
    expect.hasAssertions();

    const evaluate = vi.fn<() => Promise<unknown>>().mockResolvedValue({ bench: BENCH, readyMs: 250 });
    const close = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    vi.mocked(openParityPage).mockResolvedValue({ close, page: { evaluate } as unknown as Page });

    const reading = await loadScreen({ height: 1080, screen: "WorldScreen", width: 1920 });

    expect(openParityPage).toHaveBeenCalledExactlyOnceWith({
      height: 1080,
      isFrameRateUnlimited: false,
      screen: "WorldScreen",
      width: 1920,
    });
    expect(evaluate).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledExactlyOnceWith();
    expect(reading).toStrictEqual({ bench: BENCH, readyMs: 250 });
  });
});
