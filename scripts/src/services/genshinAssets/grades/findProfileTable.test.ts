import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { findProfileTable } from "#src/services/genshinAssets/grades/findProfileTable";
import { SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test } from "vitest";

describe(findProfileTable, () => {
  const table: IndexedAsset = { block: "", name: "", offset: 0, pathId: "-1", type: "" };
  const pathIdTableMap = new Map([[table.pathId, table]]);
  const POINTER_OFFSET = 2 * SERIALIZED_WORD_BYTES;

  test("a profile's table is the one it points at", () => {
    expect.hasAssertions();

    const profile = Buffer.alloc(POINTER_OFFSET + 3 * SERIALIZED_WORD_BYTES);
    profile.writeBigInt64LE(-1n, POINTER_OFFSET + SERIALIZED_WORD_BYTES);

    expect(findProfileTable(profile, pathIdTableMap)).toBe(table);
  });

  test("a profile that points at no table has none", () => {
    expect.hasAssertions();

    expect(findProfileTable(Buffer.alloc(POINTER_OFFSET), pathIdTableMap)).toBeUndefined();
  });
});
