import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { getOrCreate } from "@esposter/shared";

/**
 * Each trailer of a file-based question as one event per file it covers, so a file is the cell a pass dates and a
 * reopen clears. A trailer names paths, each a file or a folder's whole tree, looked up in the index of tracked paths.
 * One that covers no file the question judges, or names no path at all, stays as it was, so it still reads as naming a
 * unit no ledger holds or as a whole-question reopen. A trailer naming a unit from before the first day of paths is
 * dropped, and a sample trailer and every other ledger's are not touched.
 */
export const expandLedgerEvents = (
  events: readonly LedgerEvent[],
  { pathFilesMap, questionFiles }: LedgerEventExpansion,
): LedgerEvent[] => {
  const scopes = new Map<string, Set<string>>();
  return events.flatMap((event) => {
    // A trailer naming `<question>/<area>` is from before the first day of paths, when a question's units were grouped
    // Into areas, and covers nothing
    if (!event.namesPaths && event.ledger.includes("/") && (event.ledger.split("/")[0] ?? "") in questionFiles)
      return [];

    const files = questionFiles[event.ledger];
    if (files === undefined || event.type === LedgerEventType.Sampled || event.unit === undefined) return [event];
    // A trailer from before the first day of paths names a unit of the retired list and covers no file
    if (!event.namesPaths) return [];

    const scope = getOrCreate(scopes, event.ledger, () => new Set(files));
    const covered = new Set(event.unit.split(",").flatMap((path) => pathFilesMap.get(path.trim()) ?? []));
    const inScope = [...covered].filter((file) => scope.has(file));
    return inScope.length === 0 ? [event] : inScope.map((file) => ({ ...event, unit: file }));
  });
};
