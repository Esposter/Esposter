import { checkIsDailyResetDayCurrent } from "#src/services/time/checkIsDailyResetDayCurrent";
import { DAILY_RESET } from "#src/services/time/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsDailyResetDayCurrent, () => {
  const now = DAILY_RESET.add({ hours: 12 });

  test("a day keyed before the daily reset is stale", () => {
    expect.hasAssertions();
    expect(checkIsDailyResetDayCurrent(DAILY_RESET.subtract({ minutes: 1 }), now)).toBe(false);
  });

  test("a day keyed at or after the daily reset is kept", () => {
    expect.hasAssertions();
    expect(checkIsDailyResetDayCurrent(DAILY_RESET, now)).toBe(true);
  });

  test("a day keyed after the daily reset is kept until the next one", () => {
    expect.hasAssertions();
    expect(checkIsDailyResetDayCurrent(DAILY_RESET.add({ hours: 1 }), DAILY_RESET.add({ hours: 23 }))).toBe(true);
    expect(checkIsDailyResetDayCurrent(DAILY_RESET.add({ hours: 1 }), DAILY_RESET.add({ hours: 24 }))).toBe(false);
  });
});
