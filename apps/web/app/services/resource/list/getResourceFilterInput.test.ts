import { UNFILTERED_RESOURCE_FILTER_VALUES } from "#src/services/resource/list/constants.test";
import { getResourceFilterInput } from "#src/services/resource/list/getResourceFilterInput";
import { describe, expect, test } from "vitest";

describe(getResourceFilterInput, () => {
  // A search of only spaces has no words, and the server orders every search by relevance, so it is sent as no search
  test("sends no search for a search of only spaces", () => {
    expect.hasAssertions();

    expect(getResourceFilterInput({ ...UNFILTERED_RESOURCE_FILTER_VALUES, searchQuery: " " })).toStrictEqual({});
  });
});
