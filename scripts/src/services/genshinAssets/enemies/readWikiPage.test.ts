import { readWikiPage } from "#src/services/genshinAssets/enemies/readWikiPage";
import { toWikiPageCachePath } from "#src/services/genshinAssets/enemies/toWikiPageCachePath";
import { setupCacheDirectory } from "#src/services/genshinAssets/shared/setupCacheDirectory.test";
import { existsSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";

describe(readWikiPage, () => {
  const getCacheDirectory = setupCacheDirectory();

  test("a page the wiki answers with no revision is refused and not cached", async () => {
    expect.hasAssertions();

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ query: { pages: [{ ns: 0, pageid: 1, revisions: [], title: "Slimes" }] } }),
    );

    await expect(readWikiPage(getCacheDirectory(), "Slimes")).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: Slimes, is not a page on the wiki]`,
    );
    expect(existsSync(toWikiPageCachePath(getCacheDirectory(), "Slimes"))).toBe(false);
  });
});
