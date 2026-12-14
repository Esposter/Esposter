import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";
import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";

import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getClusterCoverages } from "#src/services/sweeps/ledgerCoverage/getClusterCoverages";
import { getFileClusters } from "#src/services/sweeps/ledgerCoverage/getFileClusters";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { readLedgerState } from "#src/services/sweeps/ledgerCoverage/readLedgerState";
import { readLedgerStatus } from "#src/services/sweeps/ledgerCoverage/readLedgerStatus";
import { statSync } from "node:fs";
import { join } from "node:path";

// Where the file-based questions stand, as the clusters a sample draws from: the files open for any question cut into
// Clusters now, so a cluster holds only files still to read, and each question's open clusters. A file the working tree
// No longer holds weighs nothing
export const readClusteredStatus = (): {
  clusters: FileCluster[];
  coverages: LedgerCoverage[];
  statuses: LedgerCoverage[];
} => {
  const { events, questionUnits } = readLedgerState();
  const statuses = readLedgerStatus(events, questionUnits);
  const files = new Set(
    statuses.flatMap(({ units }) =>
      units.filter(({ state }) => state === UnitState.Open).map(({ unit }) => normalizeLedgerUnit(unit)),
    ),
  );
  const clusters = getFileClusters(
    [...files],
    (file) => statSync(join(REPOSITORY_ROOT, file), { throwIfNoEntry: false })?.size ?? 0,
  );
  return { clusters, coverages: getClusterCoverages(statuses, clusters), statuses };
};
