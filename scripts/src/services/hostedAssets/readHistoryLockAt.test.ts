import { GAME_DATA_PRODUCT } from "#src/services/gameData/constants";
import { readHistoryLockAt } from "#src/services/hostedAssets/readHistoryLockAt";
import { describe, expect, test, vi } from "vitest";

const { runGit } = vi.hoisted(() => ({ runGit: vi.fn<(args: string[]) => string>() }));

vi.mock(import("#src/services/shared/runGit"), () => ({ runGit }));

describe(readHistoryLockAt, () => {
  const HASH = "0".repeat(64);
  const KEY = "profile/English";

  // An older revision names each entry by its bare sha256. The prune must read that revision rather than skip it, so
  // Each entry is read as the `.json` object under its key, the name that revision's publish gave it
  test("reads a revision's bare sha256 entries as the objects under their keys", () => {
    expect.hasAssertions();

    runGit.mockReturnValue(JSON.stringify({ indexes: { [KEY]: HASH }, objects: { "stats/weapons": HASH } }));

    expect(readHistoryLockAt(GAME_DATA_PRODUCT, "HEAD")).toStrictEqual({
      indexes: { [KEY]: { bytes: 0, extension: ".json", scope: KEY, sha256: HASH } },
      objects: { "stats/weapons": { bytes: 0, extension: ".json", scope: "stats/weapons", sha256: HASH } },
    });
  });
});
