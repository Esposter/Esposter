import type { LedgerIndexRow } from "#src/models/sweeps/ledgerCoverage/LedgerIndexRow";

import { OWN_TABLE_LEDGERS } from "#src/services/sweeps/ledgerCoverage/constants";
import { LedgerUnitsMap } from "#src/services/sweeps/ledgerCoverage/LedgerUnitsMap";
import { readLedgerIndex } from "#src/services/sweeps/ledgerCoverage/readLedgerIndex";

// The index rows of the file-based questions: a ledger with a table of its own or a listing that derives its units is
// No file-based question
export const readFileQuestionIndex = (): LedgerIndexRow[] =>
  readLedgerIndex().filter(({ ledger }) => !(ledger in LedgerUnitsMap) && !OWN_TABLE_LEDGERS.includes(ledger));
