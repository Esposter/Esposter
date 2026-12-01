import { UPDATED_AT_THEN_NAME_SORT_BY } from "#src/services/resource/list/constants.test";
import { deserializeResourceSortBy } from "#src/services/resource/list/deserializeResourceSortBy";
import { SortOrder } from "@esposter/db-schema";
import { describe, expect, test } from "vitest";

describe(deserializeResourceSortBy, () => {
  test("deserializes a serialized sort string", () => {
    expect.hasAssertions();

    expect(deserializeResourceSortBy("updatedAt:desc,name:asc")).toStrictEqual(UPDATED_AT_THEN_NAME_SORT_BY);
  });

  test.each([
    ["", []],
    [" :desc", []],
    ["name: ", []],
    ["name", []],
    [" :asc,name:asc", [{ key: "name", order: SortOrder.Asc }]],
  ])("drops the invalid keys, orders, and malformed entries of %j", (value, expected) => {
    expect.hasAssertions();

    expect(deserializeResourceSortBy(value)).toStrictEqual(expected);
  });
});
