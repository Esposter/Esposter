import type { SceneBench } from "genshin-world/parity/models/SceneBench";
import type { Page } from "playwright";

import { benchScreen } from "#src/services/genshinParity/page/benchScreen";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinParity/shared/openParityPage"), () => ({
  openParityPage: vi.fn<typeof openParityPage>(),
}));

describe(benchScreen, () => {
  const options = { frameCount: 600, height: 1080, screen: "WorldScreen", warmMs: 3000, width: 1920 };
  const bench: SceneBench = {
    drawCalls: 0,
    frameCalls: 1,
    geometries: 0,
    intervals: [10],
    kindCounts: {},
    programs: 0,
    textures: 0,
    triangles: 1000,
  };
  const setup = (counts: number[]) => {
    const close = vi.fn<() => Promise<void>>().mockResolvedValue();
    const send = vi.fn<(method: string) => Promise<{ metrics: [] }>>().mockResolvedValue({ metrics: [] });
    const evaluate = vi.fn<(read: (count: number) => Promise<SceneBench>, count: number) => Promise<SceneBench>>(() =>
      Promise.resolve({ ...bench, drawCalls: counts.shift() ?? 0 }),
    );
    const page = {
      context: () => ({ newCDPSession: () => Promise.resolve({ send }) }),
      evaluate,
      waitForFunction: vi.fn<() => Promise<void>>(),
      waitForTimeout: vi.fn<() => Promise<void>>(),
    };
    vi.mocked(openParityPage).mockResolvedValue({ close, page: page as unknown as Page });
    return { close, evaluate, send };
  };

  test("the world benchmark waits for stable draws before timing", async () => {
    expect.hasAssertions();

    const { evaluate } = setup([121, 121, 213, 214, 213, 214]);
    const result = await benchScreen(options);

    expect(result.drawCalls).toBe(214);
    expect(evaluate.mock.calls.map(([, count]) => count)).toStrictEqual([30, 30, 30, 30, 30, options.frameCount]);
  });

  test("a late load gets a fresh warm-up and timing window", async () => {
    expect.hasAssertions();

    setup([121, 121, 121, 180, 213, 213, 213, 213]);
    const result = await benchScreen(options);

    expect(result.drawCalls).toBe(213);
  });

  test("the world benchmark refuses a second unstable reading", async () => {
    expect.hasAssertions();

    const { close } = setup([121, 121, 121, 180, 213, 213, 213, 270]);

    await expect(benchScreen(options)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: WorldScreen, draw calls changed during timing from 213.0 to 270.0]`,
    );
    expect(close).toHaveBeenCalledTimes(1);
  });

  test("other scenes time only the requested frames", async () => {
    expect.hasAssertions();

    const { evaluate } = setup([50]);
    await benchScreen({ ...options, screen: "LoginScreen" });

    expect(evaluate.mock.calls.map(([, count]) => count)).toStrictEqual([options.frameCount]);
  });

  test("a world with no draws fails before timing and closes its page", async () => {
    expect.hasAssertions();

    const { close, send } = setup([]);

    await expect(benchScreen(options)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: WorldScreen, draw calls did not settle before timing]`,
    );
    expect(send).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });
});
