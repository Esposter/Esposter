import type { UnitCoverage } from "#src/models/sweeps/ledgerCoverage/UnitCoverage";

import { UnitState, UnitStates } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { compareText, getOrCreate } from "@esposter/shared";

// A file-based question's cells rolled up to the folder holding each, one line for every folder that still has an open
// Or sampled file, so a question's status reads as the places work remains and not as a line per file
export const getFolderCoverageLines = (ledger: string, units: readonly UnitCoverage[]): string[] => {
  const folderCounts = new Map<string, Record<UnitState, number>>();
  for (const { state, unit } of units) {
    const path = normalizeLedgerUnit(unit);
    const counts = getOrCreate(folderCounts, path.slice(0, Math.max(path.lastIndexOf("/"), 0)), () => ({
      [UnitState.Open]: 0,
      [UnitState.Sampled]: 0,
      [UnitState.Swept]: 0,
    }));
    counts[state]++;
  }
  return [...folderCounts]
    .filter(([, counts]) => counts[UnitState.Open] + counts[UnitState.Sampled] > 0)
    .toSorted(([firstFolder], [secondFolder]) => compareText(firstFolder, secondFolder))
    .map(
      ([folder, counts]) =>
        `${ledger} | ${folder || "."} | ${UnitStates.map((state) => `${state.toLowerCase()} ${counts[state]}`).join(", ")}`,
    );
};
