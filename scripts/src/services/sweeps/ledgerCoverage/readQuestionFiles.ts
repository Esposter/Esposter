import { getPathspecFiles } from "#src/services/sweeps/ledgerCoverage/getPathspecFiles";
import { readFileQuestionIndex } from "#src/services/sweeps/ledgerCoverage/readFileQuestionIndex";

// The tracked files each file-based question judges: the ones its `Scope` names, matched in memory against the one
// Listing
export const readQuestionFiles = (trackedFiles: readonly string[]): Record<string, string[]> =>
  Object.fromEntries(
    readFileQuestionIndex().map(({ ledger, pathspecs }) => [ledger, getPathspecFiles(trackedFiles, pathspecs)]),
  );
