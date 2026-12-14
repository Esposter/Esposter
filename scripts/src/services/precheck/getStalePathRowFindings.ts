import { getBacktickedTokens } from "#src/services/citations/getBacktickedTokens";
import { readLedgerUnits } from "#src/services/sweeps/ledgerCoverage/readLedgerUnits";

// Each path a note row of a question names that no tracked file is at or under. A rename or a removal leaves a row
// Naming a path nothing holds, so its note would read as about files it no longer covers. `heldPaths` holds each
// Tracked file and every folder above it, so a path is one lookup
export const getStalePathRowFindings = (label: string, text: string, heldPaths: ReadonlySet<string>): string[] =>
  readLedgerUnits(text).flatMap((unit) =>
    getBacktickedTokens(unit)
      .filter((path) => !heldPaths.has(path))
      .map(
        (path) => `stale row ${path} in ${label}: no tracked file is at or under it, so respell the row or remove it`,
      ),
  );
