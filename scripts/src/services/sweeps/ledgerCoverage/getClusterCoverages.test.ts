import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { getClusterCoverages } from "#src/services/sweeps/ledgerCoverage/getClusterCoverages";
import { describe, expect, test } from "vitest";

const getUnits = (states: UnitState[]) =>
  ["a", "b", "c"].map((file, index) => ({ state: states[index] ?? UnitState.Open, unit: `\`${file}\`` }));

describe(getClusterCoverages, () => {
  test("a cluster is open for a question when one of its files is, and a question with none open has no cluster", () => {
    expect.hasAssertions();

    const clusters = [
      { files: ["a", "b"], unit: "`a`, `b`" },
      { files: ["c"], unit: "`c`" },
    ];

    expect(
      getClusterCoverages(
        [
          { ledger: "q", units: getUnits([UnitState.Swept, UnitState.Open, UnitState.Swept]) },
          { ledger: "r", units: getUnits([UnitState.Swept, UnitState.Sampled, UnitState.Swept]) },
        ],
        clusters,
      ),
    ).toStrictEqual([
      { ledger: "q", units: [{ state: UnitState.Open, unit: "`a`, `b`" }] },
      { ledger: "r", units: [] },
    ]);
  });
});
