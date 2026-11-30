import { ResourceUpdatedFilter } from "#src/models/resource/list/ResourceUpdatedFilter";
import { getResourceUpdatedRange } from "#src/services/resource/list/getResourceUpdatedRange";
import { getEndOfDay } from "@esposter/shared";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(getResourceUpdatedRange, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date", "Temporal"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("returns no range when no filter is active", () => {
    expect.hasAssertions();

    expect(getResourceUpdatedRange("")).toStrictEqual({});
  });

  test("resolves relative presets against the current time", () => {
    expect.hasAssertions();

    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Last24Hours)).toStrictEqual({
      updatedAfter: new Date(-Temporal.Duration.from({ hours: 24 }).total("milliseconds")),
    });
    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Last7Days)).toStrictEqual({
      updatedAfter: new Date(-Temporal.Duration.from({ days: 7 }).total("milliseconds")),
    });
    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Last30Days)).toStrictEqual({
      updatedAfter: new Date(-Temporal.Duration.from({ days: 30 }).total("milliseconds")),
    });
  });

  test("passes through the custom From date and extends the To date to end-of-day", () => {
    expect.hasAssertions();

    const updatedAfter = new Date(0);
    const updatedBefore = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds"));

    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Custom)).toStrictEqual({});
    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Custom, updatedAfter)).toStrictEqual({ updatedAfter });
    expect(getResourceUpdatedRange(ResourceUpdatedFilter.Custom, updatedAfter, updatedBefore)).toStrictEqual({
      updatedAfter,
      updatedBefore: getEndOfDay(updatedBefore),
    });
  });
});
