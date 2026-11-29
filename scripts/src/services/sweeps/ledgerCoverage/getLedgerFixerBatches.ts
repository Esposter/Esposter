import type { LedgerJudgedCell } from "#src/models/sweeps/ledgerCoverage/LedgerJudgedCell";

import { getBatches } from "#src/services/shared/getBatches";
import { checkIsLedgerCellClean } from "#src/services/sweeps/ledgerCoverage/checkIsLedgerCellClean";
import { getLedgerFixerUnits } from "#src/services/sweeps/ledgerCoverage/getLedgerFixerUnits";

// The batches a fixer's files are cut into: the units of the cells that were not clean, each batch holding whole units
// Up to the findings it is given. A unit with no finding still costs one, so a file of silent units is bounded too
export const getLedgerFixerBatches = (
  cells: readonly LedgerJudgedCell[],
  unitAreas: ReadonlyMap<string, string>,
  findingsLimit: number,
) =>
  getBatches(
    getLedgerFixerUnits(
      cells.filter((cell) => !checkIsLedgerCellClean(cell)),
      unitAreas,
    ),
    (unit) =>
      Math.max(
        1,
        unit.judgements.reduce((count, { findings }) => count + findings.length, 0),
      ),
    findingsLimit,
  );
