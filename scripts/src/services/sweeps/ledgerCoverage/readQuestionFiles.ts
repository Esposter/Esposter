import { OWN_TABLE_LEDGERS } from "#src/services/sweeps/ledgerCoverage/constants";
import { getPathspecFiles } from "#src/services/sweeps/ledgerCoverage/getPathspecFiles";
import { LedgerUnitsMap } from "#src/services/sweeps/ledgerCoverage/LedgerUnitsMap";
import { readLedgerIndex } from "#src/services/sweeps/ledgerCoverage/readLedgerIndex";

// The tracked files each file-based question judges: the ones its `Scope` names, matched in memory against the one
// Listing. A ledger with a table of its own or a listing that derives its units is no file-based question
export const readQuestionFiles = (trackedFiles: readonly string[]): Record<string, string[]> =>
  Object.fromEntries(
    readLedgerIndex()
      .filter(({ ledger }) => !(ledger in LedgerUnitsMap) && !OWN_TABLE_LEDGERS.includes(ledger))
      .map(({ ledger, pathspecs }) => [ledger, getPathspecFiles(trackedFiles, pathspecs)]),
  );
