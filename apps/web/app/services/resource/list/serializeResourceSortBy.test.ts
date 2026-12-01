import { UPDATED_AT_THEN_NAME_SORT_BY } from "#src/services/resource/list/constants.test";
import { serializeResourceSortBy } from "#src/services/resource/list/serializeResourceSortBy";
import { describe, expect, test } from "vitest";

describe(serializeResourceSortBy, () => {
  test("serializes sort items to a query-safe string", () => {
    expect.hasAssertions();

    expect(serializeResourceSortBy([])).toBe("");
    expect(serializeResourceSortBy(UPDATED_AT_THEN_NAME_SORT_BY)).toBe("updatedAt:desc,name:asc");
  });
});
