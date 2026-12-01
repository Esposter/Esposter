import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { afterEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

describe(readGameDataEntry, () => {
  const gameDataBaseUrl = "game-data";

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // An empty index names no entry, yet the object prototype holds a key of this name, which must not read as one
  test("refuses an id the index does not name, even one the object prototype holds", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

    await expect(
      readGameDataEntry(gameDataBaseUrl, "bookBody/English", "constructor", z.unknown()),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: bookBody/English/constructor, is not in its index]`,
    );
  });
});
