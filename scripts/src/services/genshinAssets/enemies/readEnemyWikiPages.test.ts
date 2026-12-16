import { readEnemyWikiPages } from "#src/services/genshinAssets/enemies/readEnemyWikiPages";
import { toWikiPageCachePath } from "#src/services/genshinAssets/enemies/toWikiPageCachePath";
import { setupCacheDirectory } from "#src/services/genshinAssets/shared/setupCacheDirectory.test";
import { readFile, writeFile } from "node:fs/promises";
import { describe, expect, test, vi } from "vitest";

const createPageResponse = (title: null | string) => ({
  batchcomplete: true,
  query: { pages: [{ ns: 0, pageid: 1, revisions: [{ slots: { main: { content: "" } } }], title }] },
});
const getRequestedTitle = (input: unknown) => new URL(String(input)).searchParams.get("titles");

describe(readEnemyWikiPages, () => {
  const getCacheDirectory = setupCacheDirectory();

  test("a cached enemy page is not fetched again", async () => {
    expect.hasAssertions();

    const titles = ["Automatons", "Hilichurls"];
    const cachedPath = toWikiPageCachePath(getCacheDirectory(), "Automatons");
    const cachedJson = JSON.stringify(createPageResponse("Automatons"));
    await writeFile(cachedPath, cachedJson);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((input) => Promise.resolve(Response.json(createPageResponse(getRequestedTitle(input)))));

    await readEnemyWikiPages(titles, false, getCacheDirectory());

    expect(fetchSpy.mock.calls.map(([input]) => getRequestedTitle(input))).toStrictEqual(["Hilichurls"]);
    await expect(readFile(cachedPath, "utf8")).resolves.toBe(cachedJson);
  });
});
