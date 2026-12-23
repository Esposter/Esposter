import type { Page } from "playwright";

import { benchScreen } from "#src/services/genshinParity/page/benchScreen";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/openParityPage"), () => ({
  openParityPage: vi.fn<typeof openParityPage>(),
}));

describe(benchScreen, () => {
  const options = { frameCount: 600, height: 1080, screen: "WorldScreen", warmMs: 3000, width: 1920 };
  const setup = (counts: number[]) => {
    const close = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const send = vi.fn().mockResolvedValue({ metrics: [] });
    const evaluate = vi
      .fn()
      .mockImplementation(async () => ({
        drawCalls: counts.shift() ?? 0,
        frameCalls: 1,
        intervals: [10],
        kindCounts: {},
        triangles: 1000,
      }));
    const page = {
      context: () => ({ newCDPSession: async () => ({ send }) }),
      evaluate,
      waitForFunction: vi.fn(),
      waitForTimeout: vi.fn(),
    };
    vi.mocked(openParityPage).mockResolvedValue({ close, page: page as unknown as Page });
    return { close, evaluate, send };
  };

  test("the world benchmark waits for stable draws before timing", async () => {
    expect.hasAssertions();

    const { evaluate } = setup([121, 121, 213, 214, 213, 214]);
    const result = await benchScreen(options);

    expect(result.drawCalls).toBe(214);
    expect(evaluate).toHaveBeenCalledTimes(6);
    expect(evaluate).toHaveBeenLastCalledWith(expect.any(Function), options.frameCount);
  });

  test("a late load gets a fresh warm-up and timing window", async () => {
    expect.hasAssertions();

    setup([121, 121, 121, 180, 213, 213, 213, 213]);
    expect((await benchScreen(options)).drawCalls).toBe(213);
  });

  test("the world benchmark refuses a second unstable reading", async () => {
    expect.hasAssertions();

    const { close } = setup([121, 121, 121, 180, 213, 213, 213, 270]);
    await expect(benchScreen(options)).rejects.toThrow(/draw calls changed/u);
    expect(close).toHaveBeenCalledOnce();
  });

  test("other scenes time only the requested frames", async () => {
    expect.hasAssertions();

    const { evaluate } = setup([50]);
    await benchScreen({ ...options, screen: "LoginScreen" });
    expect(evaluate).toHaveBeenCalledExactlyOnceWith(expect.any(Function), options.frameCount);
  });

  test("a world with no draws fails before timing and closes its page", async () => {
    expect.hasAssertions();

    const { close, send } = setup([]);
    await expect(benchScreen(options)).rejects.toThrow(/draw calls/u);

    expect(send).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledOnce();
  });
});
