import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";
import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getClusterCoverages } from "#src/services/sweeps/ledgerCoverage/getClusterCoverages";
import { getFileClusters } from "#src/services/sweeps/ledgerCoverage/getFileClusters";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { readLedgerEvents } from "#src/services/sweeps/ledgerCoverage/readLedgerEvents";
import { readLedgerStatus } from "#src/services/sweeps/ledgerCoverage/readLedgerStatus";
import { readTrackedQuestionUnits } from "#src/services/sweeps/ledgerCoverage/readTrackedQuestionUnits";
import { statSync } from "node:fs";
import { join } from "node:path";

// Where the file-based questions stand, as the clusters a sample draws from: the tracked files the questions judge cut
// Into clusters now, and each question's open clusters. A file the working tree no longer holds weighs nothing
export const readClusteredStatus = (): {
  clusters: FileCluster[];
  coverages: LedgerCoverage[];
  statuses: LedgerCoverage[];
} => {
  const statuses = readLedgerStatus(readLedgerEvents(), readTrackedQuestionUnits());
  const files = new Set(statuses.flatMap(({ units }) => units.map(({ unit }) => normalizeLedgerUnit(unit))));
  const clusters = getFileClusters(
    [...files],
    (file) => statSync(join(REPOSITORY_ROOT, file), { throwIfNoEntry: false })?.size ?? 0,
  );
  return { clusters, coverages: getClusterCoverages(statuses, clusters), statuses };
};
