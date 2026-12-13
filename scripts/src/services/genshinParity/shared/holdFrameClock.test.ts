import {
  PARITY_CLOCK_STEP_MS,
  PARITY_FRAME_MS,
  PARITY_WORLD_START_MS,
} from "#src/services/genshinParity/shared/constants";
import { holdFrameClock } from "#src/services/genshinParity/shared/holdFrameClock";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(holdFrameClock, () => {
  // The machine's clock reads the epoch, an instant the held world must not read
  const machineTemporal = {
    Instant: { fromEpochMilliseconds: (epochMilliseconds: number) => ({ epochMilliseconds }) },
    Now: { instant: () => ({ epochMilliseconds: 0 }) },
  };

  beforeEach(() => {
    vi.stubGlobal("performance", { now: () => 0 });
    vi.stubGlobal("window", {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("the world clock reads its start, not the machine's, until a step moves it", () => {
    expect.hasAssertions();

    vi.stubGlobal("Temporal", machineTemporal);

    holdFrameClock(PARITY_WORLD_START_MS);

    expect(performance.now()).toBe(0);
    expect(Temporal.Now.instant().epochMilliseconds).toBe(PARITY_WORLD_START_MS);
  });

  test("the world clock moves with the held frame clock, one step at a time", () => {
    expect.hasAssertions();

    vi.stubGlobal("Temporal", machineTemporal);

    holdFrameClock(PARITY_WORLD_START_MS);
    window.parityStepFrameClock(PARITY_CLOCK_STEP_MS);
    window.parityStepFrameClock(PARITY_CLOCK_STEP_MS);

    expect(performance.now()).toBe(32);
    expect(Temporal.Now.instant().epochMilliseconds).toBe(PARITY_WORLD_START_MS + 32);
  });

  test("the world clock reads whole milliseconds after a step of one display frame", () => {
    expect.hasAssertions();

    // The page's own Instant, which refuses a fraction of a millisecond
    vi.stubGlobal("Temporal", { Instant: Temporal.Instant, Now: {} });

    holdFrameClock(PARITY_WORLD_START_MS);
    window.parityStepFrameClock(PARITY_FRAME_MS);

    expect(Temporal.Now.instant().epochMilliseconds).toBe(PARITY_WORLD_START_MS + Math.floor(PARITY_FRAME_MS));
  });
});
