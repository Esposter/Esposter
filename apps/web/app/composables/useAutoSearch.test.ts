import type { createErrorAlert } from "#src/services/trpc/createErrorAlert";

import { useAutoSearch } from "#src/composables/useAutoSearch";
import { AUTO_SEARCH_THROTTLE_MS } from "#src/services/shared/constants";
import { noop } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/trpc/createErrorAlert"), () => ({ createErrorAlert: vi.fn<typeof createErrorAlert>() }));

const setupAutoSearch = (initialSearchQuery = "") => {
  const searchQuery = ref(initialSearchQuery);
  const searchedQueries: string[] = [];
  const reset = vi.fn<() => void>();
  useAutoSearch(searchQuery, {
    reset,
    search: (newSearchQuery) => {
      searchedQueries.push(newSearchQuery);
      return Promise.resolve();
    },
  });
  return { reset, searchedQueries, searchQuery };
};

describe(useAutoSearch, () => {
  const searchQueryValue = "a";

  beforeEach(() => {
    // Not `now: 0` — the throttle compares `Date.now()` against an epoch-zero "last run", so a clock parked at 0
    // Reads the very first call as one already inside a window and defers it to the trailing edge
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("searches the query that was typed", async () => {
    expect.hasAssertions();

    const { searchedQueries, searchQuery } = setupAutoSearch();
    searchQuery.value = searchQueryValue;
    await flushPromises();

    expect(searchedQueries).toStrictEqual([searchQueryValue]);
  });

  // Nothing edits a box that starts with text, so the search it is owed is scheduled at mount rather than on an edit
  test("searches the query the box starts with", async () => {
    expect.hasAssertions();

    const { searchedQueries } = setupAutoSearch(searchQueryValue);
    await flushPromises();

    expect(searchedQueries).toStrictEqual([searchQueryValue]);
  });

  // Emptying the box discards the results it produced, so the same string typed again is a new search. Throttling
  // A copy of the query instead of the call would leave that copy holding the string it already held, its watcher
  // Would never fire, and the group would stay permanently empty
  test("searches again when the query is cleared and retyped inside one throttle window", async () => {
    expect.hasAssertions();

    const { reset, searchedQueries, searchQuery } = setupAutoSearch();
    searchQuery.value = searchQueryValue;
    await flushPromises();
    searchQuery.value = "";
    await flushPromises();

    expect(reset).toHaveBeenCalledExactlyOnceWith();

    searchQuery.value = searchQueryValue;
    await flushPromises();
    await vi.advanceTimersByTimeAsync(AUTO_SEARCH_THROTTLE_MS);

    expect(searchedQueries).toStrictEqual([searchQueryValue, searchQueryValue]);
  });

  // The trailing edge carries whatever the box holds when it fires, and an emptied box has already been reset
  test("does not search an emptied query on the trailing edge", async () => {
    expect.hasAssertions();

    const { searchedQueries, searchQuery } = setupAutoSearch();
    searchQuery.value = searchQueryValue;
    await flushPromises();
    searchQuery.value = "";
    await flushPromises();
    await vi.advanceTimersByTimeAsync(AUTO_SEARCH_THROTTLE_MS);

    expect(searchedQueries).toStrictEqual([searchQueryValue]);
  });

  // A typed query waits out the throttle before its search starts, and a list that reads an empty result there would
  // Say nothing matches a query nobody has searched yet
  test("is pending from a typed query until its search lands", async () => {
    expect.hasAssertions();

    const searchQuery = ref("");
    const { isPending } = useAutoSearch(searchQuery, { reset: noop, search: () => Promise.resolve() });
    searchQuery.value = searchQueryValue;
    await flushPromises();

    expect(isPending.value).toBe(false);

    searchQuery.value = `${searchQueryValue}b`;
    await flushPromises();

    expect(isPending.value).toBe(true);

    await vi.advanceTimersByTimeAsync(AUTO_SEARCH_THROTTLE_MS);

    expect(isPending.value).toBe(false);
  });

  // A failure is about the query the screen showed, and emptying the box is what discards that query's results
  test("clears a failed search's error when the box is emptied", async () => {
    expect.hasAssertions();

    const searchQuery = ref("");
    const { isError } = useAutoSearch(searchQuery, { reset: noop, search: () => Promise.reject(new Error(" ")) });
    searchQuery.value = searchQueryValue;
    await flushPromises();

    expect(isError.value).toBe(true);

    searchQuery.value = "";
    await flushPromises();

    expect(isError.value).toBe(false);
  });
});
