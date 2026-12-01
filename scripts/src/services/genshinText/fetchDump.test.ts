import type { Dirent, readdirSync, readFileSync } from "node:fs";

import {
  GAME_TEXT_DIRECTORY,
  GENSHIN_TEXT_SOURCE,
  MAIN_QUEST_TABLE_NAME,
  QUEST_BINARY_DIRECTORY,
  QUEST_BINARY_DIRECTORY_PATH,
} from "#src/services/genshinText/constants";
import { fetchDump } from "#src/services/genshinText/fetchDump";
import { getGitBlobSha } from "#src/services/genshinText/getGitBlobSha";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { writeProvenance } from "#src/services/provenance/writeProvenance";
import { fetchJson } from "#src/services/shared/fetchJson";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { CONTENT } = vi.hoisted(() => ({ CONTENT: "a" }));

vi.mock(import("genshin-world/definitions"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, QuestIds: [original.QuestId.BirdsEyeView], ReputationRequestQuestIds: [] };
});
vi.mock(import("#src/services/genshinText/readExcelTable"));
vi.mock(import("#src/services/provenance/writeProvenance"));
vi.mock(import("#src/services/shared/fetchJson"));
vi.mock(import("#src/services/shared/fetchOk"));
vi.mock(import("#src/services/shared/publishFile"));
vi.mock(import("node:fs"), async (importOriginal) => ({
  ...(await importOriginal()),
  existsSync: vi.fn<() => boolean>(() => true),
  readdirSync: vi.fn<() => Dirent[]>(() => [
    /* oxlint-disable selector-ban/no-restricted-syntax -- runtime: the entry is a `Dirent`, whose `is*` methods are
       node's own names, read as the fs API reads them */
    {
      isBlockDevice: () => false,
      isCharacterDevice: () => false,
      isDirectory: () => false,
      isFIFO: () => false,
      isFile: () => true,
      isSocket: () => false,
      isSymbolicLink: () => false,
      name: "352.json",
      parentPath: QUEST_BINARY_DIRECTORY,
    } satisfies Dirent,
    /* oxlint-enable selector-ban/no-restricted-syntax */
  ]) as unknown as typeof readdirSync,
  readFileSync: vi.fn<() => Buffer>(() => Buffer.from(CONTENT)) as unknown as typeof readFileSync,
}));

describe(fetchDump, () => {
  beforeEach(() => {
    vi.mocked(readExcelTable).mockImplementation((tableName) =>
      tableName === MAIN_QUEST_TABLE_NAME ? [{ id: 352 }] : [],
    );
    vi.mocked(fetchJson).mockImplementation((url) =>
      Promise.resolve({
        tree: url.endsWith(`:${QUEST_BINARY_DIRECTORY_PATH}`)
          ? [{ path: "352.json", sha: getGitBlobSha(Buffer.from(CONTENT)), type: "blob" }]
          : [],
        truncated: false,
      }),
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("a carried quest binary the dump already holds is counted once, as held", async () => {
    expect.hasAssertions();

    await expect(fetchDump()).resolves.toStrictEqual(["0 dump files fetched, 1 already held"]);
  });

  test("the dump is stamped with the text source it was fetched from", async () => {
    expect.hasAssertions();

    await fetchDump();

    const [call] = vi.mocked(writeProvenance).mock.calls;

    expect(vi.mocked(writeProvenance)).toHaveBeenCalledTimes(1);
    expect(call?.[0]).toBe(GAME_TEXT_DIRECTORY);
    expect(call?.[1].sources).toStrictEqual([GENSHIN_TEXT_SOURCE]);
  });
});
