import { readEnemyWikiPages } from "#src/services/genshinAssets/enemies/readEnemyWikiPages";
import { toWikiPageCachePath } from "#src/services/genshinAssets/enemies/toWikiPageCachePath";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const createPageResponse = (title: null | string) => ({
  batchcomplete: true,
  query: { pages: [{ ns: 0, pageid: 1, revisions: [{ slots: { main: { content: "" } } }], title }] },
});
const titleOf = (input: unknown) => new URL(String(input)).searchParams.get("titles");

describe(readEnemyWikiPages, () => {
  let cacheDirectory: string;

  beforeEach(async () => {
    cacheDirectory = await mkdtemp(join(tmpdir(), TEST_FILENAME));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(cacheDirectory, { force: true, recursive: true });
  });

  test("a cached enemy page is not fetched again", async () => {
    expect.hasAssertions();

    const titles = ["Automatons", "Hilichurls"];
    const cachedPath = toWikiPageCachePath(cacheDirectory, "Automatons");
    const cachedJson = JSON.stringify(createPageResponse("Automatons"));
    await writeFile(cachedPath, cachedJson);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((input) => Promise.resolve(Response.json(createPageResponse(titleOf(input)))));

    await readEnemyWikiPages(titles, false, cacheDirectory);

    expect(fetchSpy.mock.calls.map(([input]) => titleOf(input))).toStrictEqual(["Hilichurls"]);
    await expect(readFile(cachedPath, "utf8")).resolves.toBe(cachedJson);
  });
});
