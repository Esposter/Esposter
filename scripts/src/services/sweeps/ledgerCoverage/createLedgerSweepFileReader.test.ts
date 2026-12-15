import { FIELD_SEPARATOR, RECORD_SEPARATOR } from "#src/services/shared/constants";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { runGit } from "#src/services/shared/runGit";
import { DAY_AFTER_EPOCH_DATE } from "#src/services/sweeps/ledgerCoverage/constants.test";
import { createLedgerSweepFileReader } from "#src/services/sweeps/ledgerCoverage/createLedgerSweepFileReader";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/shared/runGit"), () => ({ runGit: vi.fn<typeof runGit>() }));

describe(createLedgerSweepFileReader, () => {
  test("resolves a carried day to its historical tree and shares the listing with an exact commit", () => {
    expect.hasAssertions();

    const oldCommit = "a";
    const newCommit = "b";
    const history = `${DAY_AFTER_EPOCH_DATE}${FIELD_SEPARATOR}${newCommit}${RECORD_SEPARATOR}${EPOCH_DATE}${FIELD_SEPARATOR}${oldCommit}${RECORD_SEPARATOR}`;
    const git = vi.mocked(runGit);
    git.mockReturnValueOnce(history).mockReturnValueOnce("a.ts\0").mockReturnValueOnce("a.ts\0b.ts\0");
    const readSweptFiles = createLedgerSweepFileReader();

    const carried = readSweptFiles({ date: EPOCH_DATE });
    const exact = readSweptFiles({ date: DAY_AFTER_EPOCH_DATE, sweepCommit: oldCommit });
    const newer = readSweptFiles({ date: DAY_AFTER_EPOCH_DATE, sweepCommit: newCommit });

    expect(carried).toStrictEqual(new Set(["a.ts"]));
    expect(exact).toBe(carried);
    expect(newer).toStrictEqual(new Set(["a.ts", "b.ts"]));
    expect(git.mock.calls.map(([args]) => args)).toStrictEqual([
      ["log", "--first-parent", "--format=%as%x1F%H%x1E"],
      ["ls-tree", "-r", "-z", "--name-only", oldCommit],
      ["ls-tree", "-r", "-z", "--name-only", newCommit],
    ]);
  });
});
