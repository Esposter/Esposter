import type { LedgerEvent } from "#src/models/sweeps/ledgerCoverage/LedgerEvent";
import type { LedgerEventExpansion } from "#src/models/sweeps/ledgerCoverage/LedgerEventExpansion";

import { LedgerEventType } from "#src/models/sweeps/ledgerCoverage/LedgerEventType";
import { getOrCreate } from "@esposter/shared";

/**
 * Each trailer of a file-based question as one event per file it covers, so a file is the cell a pass dates and a
 * reopen clears. A folder sweep dates only files in the sweep's historical tree. A folder reopen reaches the
 * currently tracked files. An exact file sweep can deliberately carry a verdict to a new path after a rename.
 * One that covers no file the question judges, or names no path at all, stays as it was, so it still reads as naming a
 * unit no ledger holds or as a whole-question reopen. A trailer naming a unit from before the first day of paths is
 * dropped, and a sample trailer and every other ledger's are not touched.
 */
export const expandLedgerEvents = (
  events: readonly LedgerEvent[],
  { pathFilesMap, questionFiles }: LedgerEventExpansion,
  readSweptFiles: (event: LedgerEvent) => ReadonlySet<string>,
): LedgerEvent[] => {
  const scopes = new Map<string, Set<string>>();
  return events.flatMap((event) => {
    // A trailer naming `<question>/<area>` is from before the first day of paths, when a question's units were grouped
    // Into areas, and covers nothing
    if (!event.namesPaths && event.ledger.includes("/") && (event.ledger.split("/")[0] ?? "") in questionFiles)
      return [];

    const files = questionFiles[event.ledger];
    if (!files || event.type === LedgerEventType.Sampled || event.unit === undefined) return [event];
    // A trailer from before the first day of paths names a unit of the retired list and covers no file
    if (!event.namesPaths) return [];

    const scope = getOrCreate(scopes, event.ledger, () => new Set(files));
    const covered = new Set<string>();
    let sweptFiles: ReadonlySet<string> | undefined;
    for (const path of event.unit.split(",")) {
      const unit = path.trim();
      const trackedFiles = pathFilesMap.get(unit) ?? [];
      const snapshot =
        event.type === LedgerEventType.Ledger && trackedFiles.length > 0 && trackedFiles[0] !== unit
          ? (sweptFiles ??= readSweptFiles(event))
          : undefined;
      for (const file of trackedFiles) if (scope.has(file) && (!snapshot || snapshot.has(file))) covered.add(file);
    }
    return covered.size === 0 ? [event] : Array.from(covered, (file) => ({ ...event, unit: file }));
  });
};
