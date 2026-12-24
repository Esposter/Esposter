import { checkIsUnitPathHeld } from "#src/services/sweeps/ledgerCoverage/checkIsUnitPathHeld";
import { getUnitPaths } from "#src/services/sweeps/ledgerCoverage/getUnitPaths";
import { readLedgerUnits } from "#src/services/sweeps/ledgerCoverage/readLedgerUnits";

// Each path for which a note row covers no tracked file. A rename or a removal leaves a row
// Naming a path nothing holds, so its note would read as about files it no longer covers. `heldPaths` holds each
// Tracked file and every folder above it, so an ordinary path takes one lookup
export const getStalePathRowFindings = (label: string, text: string, heldPaths: ReadonlySet<string>): string[] =>
  readLedgerUnits(text).flatMap((unit, _index, units) =>
    getUnitPaths(unit)
      .filter((path) => !checkIsUnitPathHeld(path, unit, units, heldPaths))
      .map((path) =>
        heldPaths.has(path)
          ? `stale row ${path} in ${label}: other rows already cover every file under it`
          : `stale row ${path} in ${label}: no tracked file is at or under it, so respell the row or remove it`,
      ),
  );
