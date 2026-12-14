import type { GetLedgerCoverageOptions } from "#src/models/sweeps/ledgerCoverage/GetLedgerCoverageOptions";
import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { UnitCoverage } from "#src/models/sweeps/ledgerCoverage/UnitCoverage";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { UnitState } from "#src/models/sweeps/ledgerCoverage/UnitState";
import { getLatestSample } from "#src/services/sweeps/ledgerCoverage/getLatestSample";
import { getUnitPaths } from "#src/services/sweeps/ledgerCoverage/getUnitPaths";
import { mergeSortedIndexes } from "#src/services/sweeps/ledgerCoverage/mergeSortedIndexes";
import { normalizeLedgerUnit } from "#src/services/sweeps/ledgerCoverage/normalizeLedgerUnit";
import { getOrCreate } from "@esposter/shared";

/**
 * Each unit's state from the ledger's events, taken in the order their dates fall rather than the order the log lists
 * them, so a carried date sits where its pass happened. A sweep raises a unit to its date and model and never lowers
 * one; a reopen clears it when it is not older than the sweep, so a sweep landing after a same-day reopen dates the
 * unit again. A unit no sweep dates is sampled while the ledger's latest sample found no defect and neither a reopen
 * nor a commit touching a path the unit names came after it; a unit naming no path cannot be told changed, so it stays
 * sampled. A reopen naming a whole area reopens only the units in that area; one naming a whole question reopens them
 * all.
 */
export const getLedgerCoverage = (
  ledger: string,
  units: readonly string[],
  events: readonly LedgerEvent[],
  {
    checkIsForcedOpen = () => false,
    readChangedPaths = () => new Set<string>(),
    readUnitArea = () => undefined,
  }: GetLedgerCoverageOptions = {},
): UnitCoverage[] => {
  const ledgerEvents = events
    .filter((event) => event.ledger === ledger)
    .toSorted((firstEvent, secondEvent) => firstEvent.date.localeCompare(secondEvent.date));
  const sample = getLatestSample(ledgerEvents, ledger);
  const isSampledClean = sample?.defects === 0;
  // Each unit reads the events that name it and the ones that name no unit, in the order the dates sort them, so the
  // Events are indexed once instead of every unit reading all of them
  const unitEventIndexes = new Map<string, number[]>();
  const wideEventIndexes: number[] = [];
  for (const [index, event] of ledgerEvents.entries()) {
    if (event.type === LedgerEventType.Sampled) continue;
    if (event.unit === undefined) wideEventIndexes.push(index);
    else getOrCreate(unitEventIndexes, event.unit, () => []).push(index);
  }
  let changedPaths: ReadonlySet<string> | undefined;

  return units.map((unit) => {
    const bareUnit = normalizeLedgerUnit(unit);
    let date: string | undefined;
    let model = "";
    let reopenDate: string | undefined;
    for (const index of mergeSortedIndexes(wideEventIndexes, unitEventIndexes.get(bareUnit) ?? [])) {
      const event = ledgerEvents[index];
      if (event === undefined) continue;
      // A reopen naming only an area of the question reopens the units that area holds, and no other
      if (event.unit === undefined && event.area !== undefined && readUnitArea(unit) !== event.area) continue;

      if (event.type === LedgerEventType.Reopens) {
        reopenDate = event.date;
        if (date === undefined || event.date >= date) date = undefined;
      } else if (date === undefined || event.date >= date) {
        date = event.date;
        ({ model } = event);
      }
    }

    if (checkIsForcedOpen(unit)) return { state: UnitState.Open, unit };
    if (date !== undefined) return { date, model, state: UnitState.Swept, unit };
    if (!sample || !isSampledClean || (reopenDate !== undefined && reopenDate >= sample.date))
      return { state: UnitState.Open, unit };

    changedPaths ??= readChangedPaths(sample.date);
    const touched = changedPaths;
    const isChanged = getUnitPaths(unit).some((path) => touched.has(path));
    return { state: isChanged ? UnitState.Open : UnitState.Sampled, unit };
  });
};
