import type { ResourceFilterValues } from "#src/models/resource/list/ResourceFilterValues";

import { ResourceUpdatedFilter } from "#src/models/resource/list/ResourceUpdatedFilter";
import { UNFILTERED_RESOURCE_FILTER_VALUES } from "#src/services/resource/list/constants.test";
import { getResourceFilterKey } from "#src/services/resource/list/getResourceFilterKey";
import { setupFakeClock } from "#src/services/resource/list/setupFakeClock.test";
import { describe, expect, test, vi } from "vitest";

describe(getResourceFilterKey, () => {
  setupFakeClock();

  // A relative preset resolves its boundary against the current time, so a key built from the resolved input
  // Would never repeat and the total would be re-counted on every page turn, page-size change and sort
  test("keys a relative preset by the selection rather than the boundary it resolves to", () => {
    expect.hasAssertions();

    const key = getResourceFilterKey({
      ...UNFILTERED_RESOURCE_FILTER_VALUES,
      updatedFilter: ResourceUpdatedFilter.Last7Days,
    });
    vi.setSystemTime(Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO("UTC").add({ days: 1 }));

    expect(
      getResourceFilterKey({ ...UNFILTERED_RESOURCE_FILTER_VALUES, updatedFilter: ResourceUpdatedFilter.Last7Days }),
    ).toBe(key);
    expect(
      getResourceFilterKey({ ...UNFILTERED_RESOURCE_FILTER_VALUES, updatedFilter: ResourceUpdatedFilter.Last30Days }),
    ).not.toBe(key);
  });

  // A custom range is the two dates the user picked, so it is the one Updated selection whose dates are part
  // Of the filter's identity
  test("keys a custom range by its dates", () => {
    expect.hasAssertions();

    const customValues = {
      ...UNFILTERED_RESOURCE_FILTER_VALUES,
      updatedAfter: new Date(0),
      updatedFilter: ResourceUpdatedFilter.Custom,
    } satisfies ResourceFilterValues;

    expect(getResourceFilterKey(customValues)).not.toBe(
      getResourceFilterKey({
        ...customValues,
        updatedAfter: new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds")),
      }),
    );
  });

  // The queries normalize a tag name before they send it, so two spellings of one filter are one filter and
  // Share a total
  test("keys the tag filters by their normalized value", () => {
    expect.hasAssertions();

    expect(getResourceFilterKey({ ...UNFILTERED_RESOURCE_FILTER_VALUES, tagName: " name " })).toBe(
      getResourceFilterKey({ ...UNFILTERED_RESOURCE_FILTER_VALUES, tagName: "name" }),
    );
  });
});
