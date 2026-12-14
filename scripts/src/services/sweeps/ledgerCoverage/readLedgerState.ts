import { readLedgerEventExpansion } from "#src/services/sweeps/ledgerCoverage/readLedgerEventExpansion";
import { readLedgerEvents } from "#src/services/sweeps/ledgerCoverage/readLedgerEvents";
import { readLedgerUnitsByLedger } from "#src/services/sweeps/ledgerCoverage/readLedgerUnitsByLedger";
import { readTrackedQuestionUnits } from "#src/services/sweeps/ledgerCoverage/readTrackedQuestionUnits";

// The trailers and the cells every ledger holds, read from one tracked listing: the files each question judges are
// Matched once and serve both the trailers' paths and the questions' cells
export const readLedgerState = (revisionRange: string[] = []) => {
  const expansion = readLedgerEventExpansion();
  const questionUnits = readTrackedQuestionUnits(expansion.questionFiles);
  return {
    events: readLedgerEvents(revisionRange, expansion),
    questionUnits,
    unitsByLedger: readLedgerUnitsByLedger(questionUnits),
  };
};
