import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { getFolderCoverageLines } from "#src/services/sweeps/ledgerCoverage/getFolderCoverageLines";
import { describe, expect, test } from "vitest";

describe(getFolderCoverageLines, () => {
  test("a folder with an open or sampled file is one line of counts, and a fully swept folder has none", () => {
    expect.hasAssertions();
    expect(
      getFolderCoverageLines("q", [
        { state: UnitState.Open, unit: "`a/x.ts`" },
        { state: UnitState.Swept, unit: "`a/y.ts`" },
        { state: UnitState.Sampled, unit: "`z.ts`" },
        { state: UnitState.Swept, unit: "`b/x.ts`" },
      ]),
    ).toStrictEqual(["q | . | open 0, sampled 1, swept 0", "q | a | open 1, sampled 0, swept 1"]);
  });
});
