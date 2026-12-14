import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";
import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { getLatestSample } from "#src/services/sweeps/ledgerCoverage/getLatestSample";
import { getLedgerCoverage } from "#src/services/sweeps/ledgerCoverage/getLedgerCoverage";
import { LedgerForcedOpenMap } from "#src/services/sweeps/ledgerCoverage/LedgerForcedOpenMap";
import { readChangedPathSets } from "#src/services/sweeps/ledgerCoverage/readChangedPathSets";
import { compareText } from "@esposter/shared";

// Every ledger's units, each with where it stands, by the events and the units each ledger holds, in name order
export const readLedgerStatus = (
  events: readonly LedgerEvent[],
  unitsByLedger: Readonly<Record<string, readonly string[]>>,
): LedgerCoverage[] => {
  // The events are grouped by ledger once, so no question reads the others'. The days a clean sample is the latest of
  // Its question, so one pass over the history serves every question
  const ledgerEventsMap = Map.groupBy(events, ({ ledger }) => ledger);
  const sampleDates = new Set(
    Object.keys(unitsByLedger).flatMap((ledger) => {
      const sample = getLatestSample(ledgerEventsMap.get(ledger) ?? [], ledger);
      return sample?.defects === 0 ? [sample.date] : [];
    }),
  );
  const changedPathSets = readChangedPathSets([...sampleDates]);
  return Object.entries(unitsByLedger)
    .toSorted(([first], [second]) => compareText(first, second))
    .map(([ledger, units]) => ({
      ledger,
      units: getLedgerCoverage(ledger, units, ledgerEventsMap.get(ledger) ?? [], {
        checkIsForcedOpen: LedgerForcedOpenMap[ledger],
        readChangedPaths: (since) => changedPathSets.get(since) ?? new Set<string>(),
      }),
    }));
};
