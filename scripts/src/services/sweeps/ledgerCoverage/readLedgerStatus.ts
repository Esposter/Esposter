import type { LedgerCoverage } from "#src/models/sweeps/ledgerCoverage/LedgerCoverage";
import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { getLedgerCoverage } from "#src/services/sweeps/ledgerCoverage/getLedgerCoverage";
import { LedgerForcedOpenMap } from "#src/services/sweeps/ledgerCoverage/LedgerForcedOpenMap";
import { readChangedPathSets } from "#src/services/sweeps/ledgerCoverage/readChangedPathSets";
import { readUnitAreas } from "#src/services/sweeps/ledgerCoverage/readPartitionUnits";

// Every ledger's units, each with where it stands, by the events and the units each ledger holds, in name order
export const readLedgerStatus = (
  events: readonly LedgerEvent[],
  unitsByLedger: Readonly<Record<string, readonly string[]>>,
): LedgerCoverage[] => {
  const unitAreas = readUnitAreas();
  // The days a clean sample is the latest of its question, so one pass over the history serves every question
  const sampleDates = new Set(
    Object.keys(unitsByLedger).flatMap((ledger) => {
      const sample = events.findLast(
        ({ ledger: eventLedger, type }) => eventLedger === ledger && type === LedgerEventType.Sampled,
      );
      return sample?.defects === 0 ? [sample.date] : [];
    }),
  );
  const changedPathSets = readChangedPathSets([...sampleDates]);
  return Object.entries(unitsByLedger)
    .toSorted(([first], [second]) => first.localeCompare(second))
    .map(([ledger, units]) => ({
      ledger,
      units: getLedgerCoverage(ledger, units, events, {
        checkIsForcedOpen: LedgerForcedOpenMap[ledger],
        readChangedPaths: (since) => changedPathSets.get(since) ?? new Set<string>(),
        readUnitArea: (unit) => unitAreas.get(unit),
      }),
    }));
};
