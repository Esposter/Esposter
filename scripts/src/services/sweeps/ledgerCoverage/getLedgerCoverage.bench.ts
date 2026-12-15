import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { EPOCH_DATE } from "#src/services/shared/fixtureConstants.test";
import { BENCH_SCALE_COUNTS } from "#src/services/sweeps/ledgerCoverage/constants.bench";
import { getChangedPathSet } from "#src/services/sweeps/ledgerCoverage/getChangedPathSet";
import { getLedgerCoverage } from "#src/services/sweeps/ledgerCoverage/getLedgerCoverage";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

const CHANGED_PATH_COUNT = 1000;
const ledger = "a";
const getEvent = (type: LedgerEventType, unit?: string): LedgerEvent => ({
  date: EPOCH_DATE,
  ledger,
  model: "",
  type,
  unit,
});
const sample: LedgerEvent = { ...getEvent(LedgerEventType.Sampled), defects: 0 };

// A question's cells at the counts the tree holds them: a folder, a package, every file. A cell is open when nothing
// Dates it, swept when a trailer names it, and sampled when only a clean sample covers it, which is the one state that
// Asks which paths changed since. Each shape runs over the same cells, so a cost that grows faster than the cells
// Shows as the gap between the scales, not between the shapes
describe(getLedgerCoverage, () => {
  test.for(BENCH_SCALE_COUNTS)("%i cells", async (cellCount, { bench }) => {
    const paths = Array.from({ length: cellCount }, (_cell, index) => `a/${index % 100}/${index}.ts`);
    const units = paths.map((path) => `\`${path}\``);
    const sweptEvents = paths.map((path) => getEvent(LedgerEventType.Ledger, path));
    const changedPaths = getChangedPathSet(paths.slice(0, CHANGED_PATH_COUNT));
    await bench.compare(
      bench("open", () => {
        getLedgerCoverage(ledger, units, []);
      }),
      bench("swept", () => {
        getLedgerCoverage(ledger, units, sweptEvents);
      }),
      bench("sampled, with paths changed since", () => {
        getLedgerCoverage(ledger, units, [sample], { readChangedPaths: () => changedPaths });
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
