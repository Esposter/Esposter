import type { FileCluster } from "#src/models/sweeps/ledgerCoverage/FileCluster";
import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";

import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getFileClusters } from "#src/services/sweeps/ledgerCoverage/getFileClusters";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { readLedgerState } from "#src/services/sweeps/ledgerCoverage/readLedgerState";
import { readLedgerStatus } from "#src/services/sweeps/ledgerCoverage/readLedgerStatus";
import { statSync } from "node:fs";
import { join } from "node:path";

// Each file-based question's status and the clusters a sample draws from. A cluster holds only files still open for
// A question. A file the working tree no longer holds weighs nothing
export const readClusteredStatus = (): { clusters: FileCluster[]; statuses: LedgerCoverage[] } => {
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
  return { clusters, statuses };
};
