import { afterEach, beforeEach, describe, vi } from "vitest";

// Pins the clock to the epoch for the suite that calls it, so a relative preset resolves against a fixed now
export const setupFakeClock = () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date", "Temporal"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });
};

describe.todo("setupFakeClock");
