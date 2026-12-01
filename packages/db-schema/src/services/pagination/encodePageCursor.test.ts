import type { PageSort } from "#src/models/pagination/PageSort";

import { SortOrder } from "#src/models/pagination/SortOrder";
import { decodePageCursor } from "#src/services/pagination/decodePageCursor";
import { encodePageCursor } from "#src/services/pagination/encodePageCursor";
import { describe, expect, test } from "vitest";

describe(encodePageCursor, () => {
  test("carries a sort value outside Latin-1, so the cursor decodes back to the value it was written with", () => {
    expect.hasAssertions();

    const sort: PageSort = { keys: ["a"], order: SortOrder.Asc };
    const cursor = { isBackward: false, values: ["名"] };

    expect(decodePageCursor(encodePageCursor(cursor), sort)).toStrictEqual(cursor);
  });
});
