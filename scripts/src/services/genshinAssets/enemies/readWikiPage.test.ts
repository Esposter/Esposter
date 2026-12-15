import { readWikiPage } from "#src/services/genshinAssets/enemies/readWikiPage";
import { toWikiPageCachePath } from "#src/services/genshinAssets/enemies/toWikiPageCachePath";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(readWikiPage, () => {
  let cacheDirectory: string;

  beforeEach(async () => {
    cacheDirectory = await createTempDirectory(TEST_FILENAME);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(cacheDirectory, { force: true, recursive: true });
  });

  test("a page the wiki answers with no revision is refused and not cached", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ query: { pages: [{ ns: 0, pageid: 1, revisions: [], title: "Slimes" }] } }),
    );

    await expect(readWikiPage(cacheDirectory, "Slimes")).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: Slimes, is not a page on the wiki]`,
    );
    expect(existsSync(toWikiPageCachePath(cacheDirectory, "Slimes"))).toBe(false);
  });
});
