import { computeProposalShips } from "#src/services/proposals/computeProposalShips";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { describe, expect, test } from "vitest";

describe(computeProposalShips, () => {
  const hash = "a";

  test("names each area a commit deleted a change from once, and never a refactor or the archive", () => {
    expect.hasAssertions();

    const names = [
      "openspec/changes/a-b/design.md",
      "openspec/changes/a-c-d/tasks.md",
      "openspec/changes/refactors-e/design.md",
      `openspec/changes/archive/${EPOCH_DATE}-f-g/design.md`,
      "openspec/specs/h/design.md",
    ].join("\n");

    expect(computeProposalShips(`\u001E${hash}\u001F0\u001F${EPOCH_DATE}\u001F\n\n${names}\n`)).toStrictEqual([
      { area: "a", date: EPOCH_DATE, hash, timestamp: 0 },
    ]);
  });
});
