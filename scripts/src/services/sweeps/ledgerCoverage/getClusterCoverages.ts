import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";
import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";

import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";

// Each question's file cells as the clusters a sample draws from: a cluster is open for a question when one of its
// Files is, and a question with none open has no cluster. The sample and the touched draw read these as their units
export const getClusterCoverages = (
  statuses: readonly LedgerCoverage[],
  clusters: readonly FileCluster[],
): LedgerCoverage[] => {
  const clusterIndexes = new Map(
    clusters.flatMap(({ files }, index) => files.map((file): [string, number] => [file, index])),
  );
  return statuses.map(({ ledger, units }) => {
    const openIndexes = new Set<number>();
    for (const { state, unit } of units) {
      if (state !== UnitState.Open) continue;

      const index = clusterIndexes.get(normalizeLedgerUnit(unit));
      if (index !== undefined) openIndexes.add(index);
    }
    return {
      ledger,
      units: [...openIndexes]
        .toSorted((firstIndex, secondIndex) => firstIndex - secondIndex)
        .flatMap((index) => {
          const cluster = clusters[index];
          return cluster === undefined ? [] : [{ state: UnitState.Open, unit: cluster.unit }];
        }),
    };
  });
};
