import type { UiSelectItem } from "#src/models/ui/UiSelectItem";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { prependNoneSelectItem } from "#src/services/ui/prependNoneSelectItem";
import { describe, expect, test } from "vitest";

describe(prependNoneSelectItem, () => {
  test("a select with no items offers only none", () => {
    expect.hasAssertions();

    expect(prependNoneSelectItem([])).toStrictEqual([{ meaning: UiIconMeaning.None, title: "None", value: "" }]);
  });

  test("none leads, ahead of the items in the order they were given", () => {
    expect.hasAssertions();

    const items: UiSelectItem<string>[] = [
      { meaning: UiIconMeaning.Columns, title: "a", value: "a" },
      { meaning: UiIconMeaning.Columns, title: "b", value: "b" },
    ];

    expect(prependNoneSelectItem(items).map(({ title }) => title)).toStrictEqual(["None", "a", "b"]);
  });

  test("the empty choice takes the title its select gives it", () => {
    expect.hasAssertions();

    expect(prependNoneSelectItem([], "a")).toStrictEqual([{ meaning: UiIconMeaning.None, title: "a", value: "" }]);
  });
});
