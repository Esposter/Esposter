import { readLedgerEventExpansion } from "#src/services/sweeps/ledgerCoverage/readLedgerEventExpansion";
import { readLedgerEvents } from "#src/services/sweeps/ledgerCoverage/readLedgerEvents";
import { readTrackedQuestionUnits } from "#src/services/sweeps/ledgerCoverage/readTrackedQuestionUnits";

// The trailers and the cells every question holds, read from one tracked listing: the files each question judges are
// Matched once and serve both the trailers' paths and the questions' cells. A caller that needs every ledger's units
// Passes `questionUnits` to `readLedgerUnitsByLedger`, so a caller that does not pays for no ledger listing
export const readLedgerState = (revisionRange: string[] = []) => {
  const expansion = readLedgerEventExpansion();
  const questionUnits = readTrackedQuestionUnits(expansion.questionFiles);
  return { events: readLedgerEvents(revisionRange, expansion), questionUnits };
};
