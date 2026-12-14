import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";
import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";
import type { LedgerSample } from "#src/models/sweeps/ledgerCoverage/LedgerSample";

import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { getOrCreate } from "@esposter/shared";

// The open cells a range's changed paths reach, one per cluster holding a changed file that is open for a question.
// Each carries every question the file is open in, in the order the clusters list them. A dated file is not drawn
// Though it changed: only a `Reopens:` trailer or a sample reopens a dated cell, which is the status's own rule.
export const getTouchedLedgerSample = (
  statuses: readonly LedgerCoverage[],
  clusters: readonly FileCluster[],
  changedPaths: readonly string[],
): LedgerSample[] => {
  const changedFiles = new Set(changedPaths);
  const clusterIndexes = new Map(
    clusters.flatMap(({ files }, index) => files.map((file): [string, number] => [file, index])),
  );
  const touchedLedgers = new Map<number, Set<string>>();
  for (const { ledger, units } of statuses)
    for (const { state, unit } of units) {
      const file = normalizeLedgerUnit(unit);
      const index = clusterIndexes.get(file);
      if (state === UnitState.Open && changedFiles.has(file) && index !== undefined)
        getOrCreate(touchedLedgers, index, () => new Set()).add(ledger);
    }

  return [...touchedLedgers]
    .toSorted(([firstIndex], [secondIndex]) => firstIndex - secondIndex)
    .flatMap(([index, ledgers]) => {
      const cluster = clusters[index];
      return cluster === undefined ? [] : [{ ledgers: [...ledgers], unit: normalizeLedgerUnit(cluster.unit) }];
    });
};
